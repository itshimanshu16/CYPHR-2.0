-- Gate 7 Migration: Informational Beef Archive, Source-Aware Timeline, Track Links & Audience Polls
-- Target: Supabase PostgreSQL (apply to cypher-dev first; separate cypher-production later)
-- Product & safety rules:
--   - Informational, source-aware archive — NOT a rap battle hosting/tournament feature.
--   - Every timeline event distinguishes claim_type (documented_fact, public_statement,
--     media_report, lyric_reference, allegation) with optional https:// source link.
--   - Split anon vs authenticated SELECT policies so anon NEVER invokes public.has_role().
--   - Beef poll raw votes remain private; aggregate counts exposed via RPC only.

do $$
begin
  create type public.beef_status as enum ('ongoing', 'inactive', 'resolved');
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  create type public.claim_type as enum (
    'documented_fact',
    'public_statement',
    'media_report',
    'lyric_reference',
    'allegation'
  );
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  create type public.date_precision as enum ('day', 'month', 'year', 'approx');
exception
  when duplicate_object then null;
end
$$;

-- 1. Beef archive records
create table if not exists public.beefs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' and char_length(slug) <= 120),
  title text not null check (char_length(btrim(title)) between 3 and 140),
  summary text not null check (char_length(btrim(summary)) between 10 and 600),
  origin_context text check (origin_context is null or char_length(origin_context) <= 2000),
  period_label text check (period_label is null or char_length(period_label) <= 60),
  status public.beef_status not null default 'inactive',
  content_status public.content_status not null default 'published' check (content_status in ('draft', 'published', 'hidden')),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists beefs_set_updated_at on public.beefs;
create trigger beefs_set_updated_at
  before update on public.beefs
  for each row
  execute function public.set_updated_at();

alter table public.beefs enable row level security;

drop policy if exists "beefs_select_anon_published" on public.beefs;
create policy "beefs_select_anon_published"
  on public.beefs
  for select
  to anon
  using (content_status = 'published');

drop policy if exists "beefs_select_auth_published_or_admin" on public.beefs;
create policy "beefs_select_auth_published_or_admin"
  on public.beefs
  for select
  to authenticated
  using (
    content_status = 'published'
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "beefs_admin_write" on public.beefs;
create policy "beefs_admin_write"
  on public.beefs
  for all
  to authenticated
  using (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- 2. Involved artists
create table if not exists public.beef_artists (
  beef_id uuid not null references public.beefs (id) on delete cascade,
  artist_id uuid not null references public.artists (id) on delete cascade,
  side_label text check (side_label is null or char_length(side_label) <= 40),
  primary key (beef_id, artist_id)
);

alter table public.beef_artists enable row level security;

drop policy if exists "beef_artists_select_anon" on public.beef_artists;
create policy "beef_artists_select_anon"
  on public.beef_artists
  for select
  to anon
  using (
    exists (
      select 1 from public.beefs b
      where b.id = beef_id and b.content_status = 'published'
    )
  );

drop policy if exists "beef_artists_select_auth" on public.beef_artists;
create policy "beef_artists_select_auth"
  on public.beef_artists
  for select
  to authenticated
  using (
    exists (
      select 1 from public.beefs b
      where b.id = beef_id and b.content_status = 'published'
    )
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "beef_artists_admin_write" on public.beef_artists;
create policy "beef_artists_admin_write"
  on public.beef_artists
  for all
  to authenticated
  using (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- 3. Linked diss tracks / songs
create table if not exists public.beef_tracks (
  beef_id uuid not null references public.beefs (id) on delete cascade,
  song_id uuid not null references public.songs (id) on delete cascade,
  context_note text check (context_note is null or char_length(context_note) <= 240),
  position smallint not null default 0 check (position >= 0),
  primary key (beef_id, song_id)
);

alter table public.beef_tracks enable row level security;

drop policy if exists "beef_tracks_select_anon" on public.beef_tracks;
create policy "beef_tracks_select_anon"
  on public.beef_tracks
  for select
  to anon
  using (
    exists (
      select 1 from public.beefs b
      where b.id = beef_id and b.content_status = 'published'
    )
  );

drop policy if exists "beef_tracks_select_auth" on public.beef_tracks;
create policy "beef_tracks_select_auth"
  on public.beef_tracks
  for select
  to authenticated
  using (
    exists (
      select 1 from public.beefs b
      where b.id = beef_id and b.content_status = 'published'
    )
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "beef_tracks_admin_write" on public.beef_tracks;
create policy "beef_tracks_admin_write"
  on public.beef_tracks
  for all
  to authenticated
  using (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- 4. Source-aware chronology timeline events
create table if not exists public.beef_timeline_events (
  id uuid primary key default gen_random_uuid(),
  beef_id uuid not null references public.beefs (id) on delete cascade,
  event_date date,
  date_precision public.date_precision not null default 'day',
  title text not null check (char_length(btrim(title)) between 3 and 140),
  summary text not null check (char_length(btrim(summary)) between 5 and 800),
  claim_type public.claim_type not null default 'documented_fact',
  source_title text check (source_title is null or char_length(source_title) <= 120),
  source_url text check (source_url is null or (source_url ~ '^https://' and char_length(source_url) <= 500)),
  position smallint not null default 0 check (position >= 0),
  created_at timestamptz not null default now()
);

create index if not exists beef_timeline_events_beef_idx
  on public.beef_timeline_events (beef_id, event_date asc nulls last, position asc, created_at asc);

alter table public.beef_timeline_events enable row level security;

drop policy if exists "beef_events_select_anon" on public.beef_timeline_events;
create policy "beef_events_select_anon"
  on public.beef_timeline_events
  for select
  to anon
  using (
    exists (
      select 1 from public.beefs b
      where b.id = beef_id and b.content_status = 'published'
    )
  );

drop policy if exists "beef_events_select_auth" on public.beef_timeline_events;
create policy "beef_events_select_auth"
  on public.beef_timeline_events
  for select
  to authenticated
  using (
    exists (
      select 1 from public.beefs b
      where b.id = beef_id and b.content_status = 'published'
    )
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "beef_events_admin_write" on public.beef_timeline_events;
create policy "beef_events_admin_write"
  on public.beef_timeline_events
  for all
  to authenticated
  using (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- 5. Audience-support polls (opinions only; raw votes kept private)
create table if not exists public.beef_polls (
  id uuid primary key default gen_random_uuid(),
  beef_id uuid not null references public.beefs (id) on delete cascade,
  question text not null check (char_length(btrim(question)) between 5 and 200),
  options text[] not null check (array_length(options, 1) between 2 and 4),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.beef_polls enable row level security;

drop policy if exists "beef_polls_select_anon" on public.beef_polls;
create policy "beef_polls_select_anon"
  on public.beef_polls
  for select
  to anon
  using (
    is_active = true
    and exists (
      select 1 from public.beefs b
      where b.id = beef_id and b.content_status = 'published'
    )
  );

drop policy if exists "beef_polls_select_auth" on public.beef_polls;
create policy "beef_polls_select_auth"
  on public.beef_polls
  for select
  to authenticated
  using (
    (
      is_active = true
      and exists (
        select 1 from public.beefs b
        where b.id = beef_id and b.content_status = 'published'
      )
    )
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "beef_polls_admin_write" on public.beef_polls;
create policy "beef_polls_admin_write"
  on public.beef_polls
  for all
  to authenticated
  using (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

create table if not exists public.beef_poll_votes (
  poll_id uuid not null references public.beef_polls (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  option_index smallint not null check (option_index >= 0 and option_index <= 3),
  created_at timestamptz not null default now(),
  primary key (poll_id, user_id)
);

alter table public.beef_poll_votes enable row level security;

drop policy if exists "beef_poll_votes_select_own" on public.beef_poll_votes;
create policy "beef_poll_votes_select_own"
  on public.beef_poll_votes
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "beef_poll_votes_insert_own" on public.beef_poll_votes;
create policy "beef_poll_votes_insert_own"
  on public.beef_poll_votes
  for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.beef_polls bp
      where bp.id = poll_id
        and bp.is_active = true
        and option_index < array_length(bp.options, 1)
    )
  );

drop policy if exists "beef_poll_votes_update_own" on public.beef_poll_votes;
create policy "beef_poll_votes_update_own"
  on public.beef_poll_votes
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.beef_polls bp
      where bp.id = poll_id
        and bp.is_active = true
        and option_index < array_length(bp.options, 1)
    )
  );

-- 6. Public aggregate RPC for poll tallies (no voter identities exposed)
create or replace function public.get_beef_poll_results(_poll_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_options text[];
  v_total integer;
  v_counts jsonb;
begin
  select bp.options into v_options
  from public.beef_polls bp
  join public.beefs b on b.id = bp.beef_id
  where bp.id = _poll_id
    and b.content_status = 'published';

  if v_options is null then
    return jsonb_build_object('total', 0, 'counts', '[]'::jsonb);
  end if;

  select count(*)::integer into v_total
  from public.beef_poll_votes
  where poll_id = _poll_id;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'index', idx - 1,
        'label', v_options[idx],
        'count', coalesce(vc.cnt, 0)
      )
      order by idx asc
    ),
    '[]'::jsonb
  )
  into v_counts
  from generate_subscripts(v_options, 1) as idx
  left join (
    select option_index, count(*)::integer as cnt
    from public.beef_poll_votes
    where poll_id = _poll_id
    group by option_index
  ) vc on vc.option_index = (idx - 1);

  return jsonb_build_object('total', v_total, 'counts', v_counts);
end;
$$;

revoke all on function public.get_beef_poll_results(uuid) from public;
grant execute on function public.get_beef_poll_results(uuid) to anon, authenticated;

-- 7. Explicit table grants
revoke all on public.beefs, public.beef_artists, public.beef_tracks, public.beef_timeline_events, public.beef_polls from anon, authenticated;
grant select on public.beefs, public.beef_artists, public.beef_tracks, public.beef_timeline_events, public.beef_polls to anon, authenticated;
grant insert, update, delete on public.beefs, public.beef_artists, public.beef_tracks, public.beef_timeline_events, public.beef_polls to authenticated;

revoke all on public.beef_poll_votes from anon, authenticated;
grant select, insert, update on public.beef_poll_votes to authenticated;
