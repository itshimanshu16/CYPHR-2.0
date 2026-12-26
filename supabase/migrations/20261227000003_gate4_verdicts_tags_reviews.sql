-- Gate 4 Slice 2 Migration: Optional Verdicts, Conversational Reaction Tags (max 3),
-- Optional Written Reviews (decoupled from quick ratings), and Review Reactions.
-- Target: Supabase PostgreSQL (apply to cypher-dev first; separate cypher-production later)
-- Security invariants:
--   - Split anon vs authenticated SELECT policies so anon NEVER invokes public.has_role().
--   - Raw ratings remain private (owner-only RLS); public sees aggregate verdict/tag counts via RPC.
--   - Max 3 reaction tags per rating enforced BOTH in app Zod schema AND in DB trigger.
--   - Reviews remain completely optional & separate from quick ratings (P-06).

-- 1. Verdict enum (human, conversational labels)
do $$
begin
  create type public.rating_verdict as enum (
    'banger',
    'on_repeat',
    'hits_different',
    'solid_track',
    'not_my_vibe',
    'didnt_hit'
  );
exception
  when duplicate_object then null;
end
$$;

-- 2. Optional verdict column on raw ratings (nullable — numeric score alone stays valid)
alter table public.ratings
  add column if not exists verdict public.rating_verdict;

-- 3. Curated conversational reaction tags bank
create table if not exists public.reaction_tags (
  slug text primary key check (slug = lower(slug) and slug ~ '^[a-z0-9_]{2,40}$'),
  label text not null check (char_length(btrim(label)) between 2 and 48),
  category text not null check (category in ('lyrics', 'flow', 'beat', 'hook', 'vibe', 'critical')),
  sort_order smallint not null default 0,
  is_active boolean not null default true
);

alter table public.reaction_tags enable row level security;

drop policy if exists "reaction_tags_select_public" on public.reaction_tags;
create policy "reaction_tags_select_public"
  on public.reaction_tags
  for select
  to anon, authenticated
  using (is_active = true);

-- Seed curated, newcomer-friendly listener reactions (positive, mixed, critical)
insert into public.reaction_tags (slug, label, category, sort_order, is_active)
values
  ('bar_was_crazy',      'That Bar Was Crazy',     'lyrics',   1,  true),
  ('lyrics_hit_home',    'Lyrics Hit Home',        'lyrics',   2,  true),
  ('mad_wordplay',       'Mad Wordplay',           'lyrics',   3,  true),
  ('flow_too_smooth',    'Flow Too Smooth',        'flow',     4,  true),
  ('bro_went_off',       'Went Off On The Verse',  'flow',     5,  true),
  ('crazy_delivery',     'Crazy Delivery',         'flow',     6,  true),
  ('beat_goes_hard',     'Beat Goes Hard',         'beat',     7,  true),
  ('production_clean',   'Production Is Clean',    'beat',     8,  true),
  ('insane_switchup',    'Insane Switch-up',       'beat',     9,  true),
  ('hook_stuck',         'Hook Stuck In My Head',  'hook',     10, true),
  ('catchy_hook',        'Super Catchy',           'hook',     11, true),
  ('gave_me_chills',     'Gave Me Chills',         'vibe',     12, true),
  ('straight_vibes',     'Straight Vibes',         'vibe',     13, true),
  ('beat_carried_it',    'Beat Carried It',        'critical', 14, true),
  ('hook_fell_flat',     'Hook Fell Flat',         'critical', 15, true),
  ('felt_repetitive',    'Felt Repetitive',        'critical', 16, true)
on conflict (slug) do update
set
  label = excluded.label,
  category = excluded.category,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

-- 4. Normalized join table: rating <-> reaction tags (max 3 per rating enforced in DB)
create table if not exists public.rating_tags (
  rating_id uuid not null references public.ratings (id) on delete cascade,
  tag_slug text not null references public.reaction_tags (slug) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (rating_id, tag_slug)
);

create index if not exists rating_tags_tag_slug_idx on public.rating_tags (tag_slug);

create or replace function public.enforce_max_rating_tags()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  -- Serialize concurrent inserts for the same rating row.
  perform 1 from public.ratings where id = new.rating_id for update;
  select count(*) into v_count
  from public.rating_tags
  where rating_id = new.rating_id;

  if v_count >= 3 then
    raise exception 'Maximum of 3 reaction tags allowed per rating' using errcode = '22023';
  end if;
  return new;
end;
$$;

drop trigger if exists rating_tags_max_three on public.rating_tags;
create trigger rating_tags_max_three
  before insert on public.rating_tags
  for each row
  execute function public.enforce_max_rating_tags();

alter table public.rating_tags enable row level security;

drop policy if exists "rating_tags_select_own" on public.rating_tags;
create policy "rating_tags_select_own"
  on public.rating_tags
  for select
  to authenticated
  using (
    exists (
      select 1 from public.ratings r
      where r.id = rating_id and r.user_id = auth.uid()
    )
  );

drop policy if exists "rating_tags_insert_own" on public.rating_tags;
create policy "rating_tags_insert_own"
  on public.rating_tags
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.ratings r
      where r.id = rating_id and r.user_id = auth.uid()
    )
  );

drop policy if exists "rating_tags_delete_own" on public.rating_tags;
create policy "rating_tags_delete_own"
  on public.rating_tags
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.ratings r
      where r.id = rating_id and r.user_id = auth.uid()
    )
  );

-- 5. Public aggregate RPC for "The Janta's Take" (verdict + top tag counts; NO voter identities)
create or replace function public.get_song_jantas_take(_song_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_verdicts jsonb;
  v_tags jsonb;
begin
  -- Return empty counts for non-published songs when caller is not an admin.
  if not exists (
    select 1 from public.songs s
    where s.id = _song_id
      and (
        s.status = 'published'
        or (
          auth.uid() is not null
          and (
            public.has_role(auth.uid(), 'admin')
            or public.has_role(auth.uid(), 'super_admin')
          )
        )
      )
  ) then
    return jsonb_build_object('verdicts', '[]'::jsonb, 'tags', '[]'::jsonb);
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object('verdict', verdict, 'count', cnt)
      order by cnt desc, verdict asc
    ),
    '[]'::jsonb
  )
  into v_verdicts
  from (
    select r.verdict::text as verdict, count(*)::integer as cnt
    from public.ratings r
    where r.song_id = _song_id and r.verdict is not null
    group by r.verdict
  ) v;

  select coalesce(
    jsonb_agg(
      jsonb_build_object('slug', slug, 'label', label, 'category', category, 'count', cnt)
      order by cnt desc, sort_order asc
    ),
    '[]'::jsonb
  )
  into v_tags
  from (
    select rt.slug, t.label, t.category, t.sort_order, count(*)::integer as cnt
    from public.rating_tags rt
    join public.ratings r on r.id = rt.rating_id
    join public.reaction_tags t on t.slug = rt.tag_slug
    where r.song_id = _song_id
    group by rt.slug, t.label, t.category, t.sort_order
    order by cnt desc, t.sort_order asc
    limit 10
  ) tg;

  return jsonb_build_object('verdicts', v_verdicts, 'tags', v_tags);
end;
$$;

revoke all on function public.get_song_jantas_take(uuid) from public;
grant execute on function public.get_song_jantas_take(uuid) to anon, authenticated;

-- 6. Written reviews (decoupled from quick ratings per P-06; one review per user per song)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  song_id uuid not null references public.songs (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 10 and 2000),
  status public.content_status not null default 'published' check (status in ('published', 'hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, song_id)
);

create index if not exists reviews_song_status_created_idx
  on public.reviews (song_id, status, created_at desc);

drop trigger if exists reviews_set_updated_at on public.reviews;
create trigger reviews_set_updated_at
  before update on public.reviews
  for each row
  execute function public.set_updated_at();

alter table public.reviews enable row level security;

-- Split SELECT policies so anon never calls public.has_role()
drop policy if exists "reviews_select_anon_published" on public.reviews;
create policy "reviews_select_anon_published"
  on public.reviews
  for select
  to anon
  using (
    status = 'published'
    and exists (
      select 1 from public.songs s
      where s.id = song_id and s.status = 'published'
    )
  );

drop policy if exists "reviews_select_auth_published_own_or_staff" on public.reviews;
create policy "reviews_select_auth_published_own_or_staff"
  on public.reviews
  for select
  to authenticated
  using (
    (
      status = 'published'
      and exists (
        select 1 from public.songs s
        where s.id = song_id and s.status = 'published'
      )
    )
    or auth.uid() = user_id
    or public.has_role(auth.uid(), 'moderator')
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "reviews_insert_own" on public.reviews;
create policy "reviews_insert_own"
  on public.reviews
  for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and status = 'published'
    and exists (
      select 1 from public.songs s
      where s.id = song_id and s.status = 'published'
    )
  );

drop policy if exists "reviews_update_own" on public.reviews;
create policy "reviews_update_own"
  on public.reviews
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and status = 'published');

drop policy if exists "reviews_delete_own_or_staff" on public.reviews;
create policy "reviews_delete_own_or_staff"
  on public.reviews
  for delete
  to authenticated
  using (
    auth.uid() = user_id
    or public.has_role(auth.uid(), 'moderator')
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- 7. Helpful/like reactions on written reviews
create table if not exists public.review_reactions (
  review_id uuid not null references public.reviews (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (review_id, user_id)
);

create index if not exists review_reactions_review_id_idx on public.review_reactions (review_id);

alter table public.review_reactions enable row level security;

drop policy if exists "review_reactions_select_public" on public.review_reactions;
create policy "review_reactions_select_public"
  on public.review_reactions
  for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.reviews rv
      where rv.id = review_id and rv.status = 'published'
    )
  );

drop policy if exists "review_reactions_insert_own" on public.review_reactions;
create policy "review_reactions_insert_own"
  on public.review_reactions
  for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.reviews rv
      where rv.id = review_id and rv.status = 'published'
    )
  );

drop policy if exists "review_reactions_delete_own" on public.review_reactions;
create policy "review_reactions_delete_own"
  on public.review_reactions
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- 8. Explicit table grants (defense in depth alongside RLS)
revoke all on public.reaction_tags from anon, authenticated;
grant select on public.reaction_tags to anon, authenticated;

revoke all on public.rating_tags from anon, authenticated;
grant select, insert, delete on public.rating_tags to authenticated;

revoke all on public.reviews from anon, authenticated;
grant select on public.reviews to anon, authenticated;
grant insert (song_id, user_id, body, status) on public.reviews to authenticated;
grant update (body) on public.reviews to authenticated;
grant delete on public.reviews to authenticated;

revoke all on public.review_reactions from anon, authenticated;
grant select on public.review_reactions to anon, authenticated;
grant insert, delete on public.review_reactions to authenticated;
