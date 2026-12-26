-- Gate 5 Migration: Public Community (Posts, Likes, Bounded Comments/Replies, Reports & Moderation)
-- Target: Supabase PostgreSQL (apply to cypher-dev first; separate cypher-production later)
-- Non-negotiable product boundaries:
--   - NO conversations, direct_messages, private_messages, group_chats, or private inbox tables.
--   - Split anon vs authenticated SELECT policies so anon NEVER invokes public.has_role().
--   - Comment replies strictly bounded to max 2 levels (top-level + direct reply) via DB trigger.
--   - Reports are writable by signed-in users (one active per user/target) and readable/resolvable
--     ONLY by moderator/admin/super_admin.

-- 1. Enums
do $$
begin
  create type public.post_category as enum (
    'releases',
    'lyrics_bars',
    'artists',
    'beef_diss',
    'underground',
    'opinions',
    'culture'
  );
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  create type public.comment_target_type as enum ('post', 'song');
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  create type public.report_target_type as enum ('post', 'comment', 'review');
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  create type public.report_reason as enum (
    'spam',
    'harassment',
    'hate',
    'misinformation',
    'impersonation',
    'copyright',
    'other'
  );
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  create type public.report_status as enum ('open', 'dismissed', 'actioned');
exception
  when duplicate_object then null;
end
$$;

-- 2. Public community posts
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category public.post_category not null default 'opinions',
  body text not null check (char_length(btrim(body)) between 3 and 1500),
  linked_song_id uuid references public.songs (id) on delete set null,
  linked_artist_id uuid references public.artists (id) on delete set null,
  status public.content_status not null default 'published' check (status in ('published', 'hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_status_created_idx on public.posts (status, created_at desc);
create index if not exists posts_category_created_idx on public.posts (category, status, created_at desc);
create index if not exists posts_linked_song_idx on public.posts (linked_song_id) where linked_song_id is not null;
create index if not exists posts_linked_artist_idx on public.posts (linked_artist_id) where linked_artist_id is not null;

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at
  before update on public.posts
  for each row
  execute function public.set_updated_at();

alter table public.posts enable row level security;

drop policy if exists "posts_select_anon_published" on public.posts;
create policy "posts_select_anon_published"
  on public.posts
  for select
  to anon
  using (status = 'published');

drop policy if exists "posts_select_auth_published_own_or_staff" on public.posts;
create policy "posts_select_auth_published_own_or_staff"
  on public.posts
  for select
  to authenticated
  using (
    status = 'published'
    or auth.uid() = user_id
    or public.has_role(auth.uid(), 'moderator')
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "posts_insert_own" on public.posts;
create policy "posts_insert_own"
  on public.posts
  for insert
  to authenticated
  with check (auth.uid() = user_id and status = 'published');

drop policy if exists "posts_update_own_or_staff" on public.posts;
create policy "posts_update_own_or_staff"
  on public.posts
  for update
  to authenticated
  using (
    auth.uid() = user_id
    or public.has_role(auth.uid(), 'moderator')
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    (auth.uid() = user_id and status = 'published')
    or public.has_role(auth.uid(), 'moderator')
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "posts_delete_own_or_staff" on public.posts;
create policy "posts_delete_own_or_staff"
  on public.posts
  for delete
  to authenticated
  using (
    auth.uid() = user_id
    or public.has_role(auth.uid(), 'moderator')
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- 3. Post likes / reactions
create table if not exists public.post_reactions (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create index if not exists post_reactions_post_id_idx on public.post_reactions (post_id);

alter table public.post_reactions enable row level security;

drop policy if exists "post_reactions_select_public" on public.post_reactions;
create policy "post_reactions_select_public"
  on public.post_reactions
  for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.posts p
      where p.id = post_id and p.status = 'published'
    )
  );

drop policy if exists "post_reactions_insert_own" on public.post_reactions;
create policy "post_reactions_insert_own"
  on public.post_reactions
  for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.posts p
      where p.id = post_id and p.status = 'published'
    )
  );

drop policy if exists "post_reactions_delete_own" on public.post_reactions;
create policy "post_reactions_delete_own"
  on public.post_reactions
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- 4. Public comments & bounded 2-level replies (attached to posts or songs)
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  target_type public.comment_target_type not null,
  target_id uuid not null,
  parent_comment_id uuid references public.comments (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 2 and 1000),
  status public.content_status not null default 'published' check (status in ('published', 'hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists comments_target_created_idx
  on public.comments (target_type, target_id, status, created_at asc);
create index if not exists comments_parent_id_idx
  on public.comments (parent_comment_id)
  where parent_comment_id is not null;

drop trigger if exists comments_set_updated_at on public.comments;
create trigger comments_set_updated_at
  before update on public.comments
  for each row
  execute function public.set_updated_at();

create or replace function public.enforce_comment_target_and_depth()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_parent_target_type public.comment_target_type;
  v_parent_target_id uuid;
  v_parent_parent_id uuid;
begin
  -- Verify target record exists and is published.
  if new.target_type = 'post' then
    if not exists (
      select 1 from public.posts p where p.id = new.target_id and p.status = 'published'
    ) then
      raise exception 'Target post not found or unavailable' using errcode = '22023';
    end if;
  elsif new.target_type = 'song' then
    if not exists (
      select 1 from public.songs s where s.id = new.target_id and s.status = 'published'
    ) then
      raise exception 'Target song not found or unavailable' using errcode = '22023';
    end if;
  end if;

  -- Enforce bounded 2-level reply depth & matching parent target.
  if new.parent_comment_id is not null then
    select target_type, target_id, parent_comment_id
    into v_parent_target_type, v_parent_target_id, v_parent_parent_id
    from public.comments
    where id = new.parent_comment_id;

    if not found then
      raise exception 'Parent comment not found' using errcode = '22023';
    end if;
    if v_parent_parent_id is not null then
      raise exception 'Replies are limited to 1 level deep' using errcode = '22023';
    end if;
    if v_parent_target_type <> new.target_type or v_parent_target_id <> new.target_id then
      raise exception 'Reply target must match parent comment target' using errcode = '22023';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists comments_enforce_rules on public.comments;
create trigger comments_enforce_rules
  before insert on public.comments
  for each row
  execute function public.enforce_comment_target_and_depth();

alter table public.comments enable row level security;

drop policy if exists "comments_select_anon_published" on public.comments;
create policy "comments_select_anon_published"
  on public.comments
  for select
  to anon
  using (status = 'published');

drop policy if exists "comments_select_auth_published_own_or_staff" on public.comments;
create policy "comments_select_auth_published_own_or_staff"
  on public.comments
  for select
  to authenticated
  using (
    status = 'published'
    or auth.uid() = user_id
    or public.has_role(auth.uid(), 'moderator')
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "comments_insert_own" on public.comments;
create policy "comments_insert_own"
  on public.comments
  for insert
  to authenticated
  with check (auth.uid() = user_id and status = 'published');

drop policy if exists "comments_update_staff_hide" on public.comments;
create policy "comments_update_staff_hide"
  on public.comments
  for update
  to authenticated
  using (
    public.has_role(auth.uid(), 'moderator')
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'moderator')
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "comments_delete_own_or_staff" on public.comments;
create policy "comments_delete_own_or_staff"
  on public.comments
  for delete
  to authenticated
  using (
    auth.uid() = user_id
    or public.has_role(auth.uid(), 'moderator')
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- 5. Content reports & moderation queue (staff read/update only)
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users (id) on delete cascade,
  target_type public.report_target_type not null,
  target_id uuid not null,
  reason public.report_reason not null,
  details text check (details is null or char_length(details) <= 500),
  status public.report_status not null default 'open',
  resolved_by uuid references auth.users (id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  unique (reporter_id, target_type, target_id)
);

create index if not exists reports_status_created_idx on public.reports (status, created_at desc);

alter table public.reports enable row level security;

drop policy if exists "reports_select_staff_only" on public.reports;
create policy "reports_select_staff_only"
  on public.reports
  for select
  to authenticated
  using (
    public.has_role(auth.uid(), 'moderator')
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "reports_insert_own" on public.reports;
create policy "reports_insert_own"
  on public.reports
  for insert
  to authenticated
  with check (auth.uid() = reporter_id and status = 'open');

drop policy if exists "reports_update_staff_only" on public.reports;
create policy "reports_update_staff_only"
  on public.reports
  for update
  to authenticated
  using (
    public.has_role(auth.uid(), 'moderator')
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'moderator')
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- 6. Allow moderators to also record audit actions & hide reported reviews
drop policy if exists "reviews_update_own" on public.reviews;
drop policy if exists "reviews_update_own_or_staff" on public.reviews;
create policy "reviews_update_own_or_staff"
  on public.reviews
  for update
  to authenticated
  using (
    auth.uid() = user_id
    or public.has_role(auth.uid(), 'moderator')
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    (auth.uid() = user_id and status = 'published')
    or public.has_role(auth.uid(), 'moderator')
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

create or replace function public.record_staff_audit(
  _action text,
  _target_type text,
  _target_id text default null,
  _reason text default null,
  _metadata jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (
    public.has_role(auth.uid(), 'moderator')
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  ) then
    raise exception 'forbidden: moderator or admin role required' using errcode = '42501';
  end if;

  insert into public.audit_logs (actor_id, action, target_type, target_id, reason, metadata)
  values (auth.uid(), _action, _target_type, _target_id, _reason, coalesce(_metadata, '{}'::jsonb));
end;
$$;

revoke all on function public.record_staff_audit(text, text, text, text, jsonb) from public;
grant execute on function public.record_staff_audit(text, text, text, text, jsonb) to authenticated;

-- 7. Explicit table grants (defense in depth alongside RLS)
revoke all on public.posts from anon, authenticated;
grant select on public.posts to anon, authenticated;
grant insert (user_id, category, body, linked_song_id, linked_artist_id, status) on public.posts to authenticated;
grant update (body, status) on public.posts to authenticated;
grant delete on public.posts to authenticated;

revoke all on public.post_reactions from anon, authenticated;
grant select on public.post_reactions to anon, authenticated;
grant insert, delete on public.post_reactions to authenticated;

revoke all on public.comments from anon, authenticated;
grant select on public.comments to anon, authenticated;
grant insert (user_id, target_type, target_id, parent_comment_id, body, status) on public.comments to authenticated;
grant update (status) on public.comments to authenticated;
grant delete on public.comments to authenticated;

revoke all on public.reports from anon, authenticated;
grant select on public.reports to authenticated;
grant insert (reporter_id, target_type, target_id, reason, details, status) on public.reports to authenticated;
grant update (status, resolved_by, resolved_at) on public.reports to authenticated;

-- Allow staff status hiding on reviews
grant update (status) on public.reviews to authenticated;
