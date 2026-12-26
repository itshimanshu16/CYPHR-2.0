-- Gate 3 + Gate 4 Core Migration: Music Catalogue, Credits, Official Links, Quick 1-10 Ratings, Atomic Aggregates
-- Target: Supabase PostgreSQL (apply to cypher-dev first; separate cypher-production later)
-- Security invariants:
--   - Default-deny RLS on every table.
--   - Catalogue mutations restricted to admin/super_admin.
--   - One active rating per user per song: UNIQUE (user_id, song_id).
--   - Rating range enforced in DB: CHECK (score BETWEEN 1 AND 10).
--   - Aggregates live separately in song_rating_aggregates with ZERO client write policies.
--   - Trigger recomputes aggregates directly from raw ratings inside the transaction.

-- 1. Enums
do $$
begin
  create type public.content_status as enum ('draft', 'published', 'hidden');
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  create type public.release_type as enum (
    'single',
    'album_track',
    'ep_track',
    'mixtape_track',
    'freestyle',
    'cypher',
    'diss_track'
  );
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  create type public.song_artist_role as enum ('main', 'featured');
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  create type public.music_provider as enum ('spotify', 'youtube', 'apple_music', 'soundcloud');
exception
  when duplicate_object then null;
end
$$;

-- 2. Artists (independent from auth.users; profiles can exist before an artist claims them)
create table if not exists public.artists (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' and char_length(slug) <= 100),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  bio text check (bio is null or char_length(bio) <= 1200),
  city text check (city is null or char_length(city) <= 80),
  country text check (country is null or char_length(country) <= 80),
  languages text[] not null default '{}',
  image_url text check (image_url is null or (image_url ~ '^https://' and char_length(image_url) <= 500)),
  status public.content_status not null default 'published',
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists artists_status_name_idx on public.artists (status, name);

drop trigger if exists artists_set_updated_at on public.artists;
create trigger artists_set_updated_at
  before update on public.artists
  for each row
  execute function public.set_updated_at();

alter table public.artists enable row level security;

drop policy if exists "artists_select_published_or_admin" on public.artists;
create policy "artists_select_published_or_admin"
  on public.artists
  for select
  to anon, authenticated
  using (
    status = 'published'
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "artists_admin_insert" on public.artists;
create policy "artists_admin_insert"
  on public.artists
  for insert
  to authenticated
  with check (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "artists_admin_update" on public.artists;
create policy "artists_admin_update"
  on public.artists
  for update
  to authenticated
  using (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "artists_admin_delete" on public.artists;
create policy "artists_admin_delete"
  on public.artists
  for delete
  to authenticated
  using (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- 3. Songs
create table if not exists public.songs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' and char_length(slug) <= 120),
  title text not null check (char_length(btrim(title)) between 1 and 140),
  release_date date,
  release_type public.release_type not null default 'single',
  language text not null check (char_length(btrim(language)) between 2 and 40),
  producer_credits text check (producer_credits is null or char_length(producer_credits) <= 240),
  lyricist_credits text check (lyricist_credits is null or char_length(lyricist_credits) <= 240),
  cover_url text check (cover_url is null or (cover_url ~ '^https://' and char_length(cover_url) <= 500)),
  status public.content_status not null default 'published',
  search_vector tsvector generated always as (
    to_tsvector(
      'simple',
      coalesce(title, '') || ' ' ||
      coalesce(language, '') || ' ' ||
      coalesce(producer_credits, '') || ' ' ||
      coalesce(lyricist_credits, '')
    )
  ) stored,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists songs_status_release_date_idx on public.songs (status, release_date desc nulls last, created_at desc);
create index if not exists songs_status_language_idx on public.songs (status, language);
create index if not exists songs_search_vector_idx on public.songs using gin (search_vector);

drop trigger if exists songs_set_updated_at on public.songs;
create trigger songs_set_updated_at
  before update on public.songs
  for each row
  execute function public.set_updated_at();

alter table public.songs enable row level security;

drop policy if exists "songs_select_published_or_admin" on public.songs;
create policy "songs_select_published_or_admin"
  on public.songs
  for select
  to anon, authenticated
  using (
    status = 'published'
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "songs_admin_insert" on public.songs;
create policy "songs_admin_insert"
  on public.songs
  for insert
  to authenticated
  with check (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "songs_admin_update" on public.songs;
create policy "songs_admin_update"
  on public.songs
  for update
  to authenticated
  using (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "songs_admin_delete" on public.songs;
create policy "songs_admin_delete"
  on public.songs
  for delete
  to authenticated
  using (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- 4. Song <-> Artist relationships (main & featured)
create table if not exists public.song_artists (
  song_id uuid not null references public.songs (id) on delete cascade,
  artist_id uuid not null references public.artists (id) on delete cascade,
  role public.song_artist_role not null default 'main',
  position smallint not null default 0 check (position >= 0),
  primary key (song_id, artist_id)
);

create index if not exists song_artists_artist_id_idx on public.song_artists (artist_id);

alter table public.song_artists enable row level security;

drop policy if exists "song_artists_select_public_or_admin" on public.song_artists;
create policy "song_artists_select_public_or_admin"
  on public.song_artists
  for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.songs s
      where s.id = song_id and s.status = 'published'
    )
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "song_artists_admin_write" on public.song_artists;
create policy "song_artists_admin_write"
  on public.song_artists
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

-- 5. Official external listening links (no ripping/hosting audio)
create table if not exists public.song_external_links (
  id uuid primary key default gen_random_uuid(),
  song_id uuid not null references public.songs (id) on delete cascade,
  provider public.music_provider not null,
  url text not null check (url ~ '^https://' and char_length(url) <= 500),
  created_at timestamptz not null default now(),
  unique (song_id, provider)
);

alter table public.song_external_links enable row level security;

drop policy if exists "song_links_select_public_or_admin" on public.song_external_links;
create policy "song_links_select_public_or_admin"
  on public.song_external_links
  for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.songs s
      where s.id = song_id and s.status = 'published'
    )
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "song_links_admin_write" on public.song_external_links;
create policy "song_links_admin_write"
  on public.song_external_links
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

-- 6. Raw user quick ratings (1-10 integer; one active rating per user per song)
create table if not exists public.ratings (
  id uuid primary key default gen_random_uuid(),
  song_id uuid not null references public.songs (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  score smallint not null check (score between 1 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, song_id)
);

create index if not exists ratings_song_id_idx on public.ratings (song_id);

drop trigger if exists ratings_set_updated_at on public.ratings;
create trigger ratings_set_updated_at
  before update on public.ratings
  for each row
  execute function public.set_updated_at();

alter table public.ratings enable row level security;

-- Privacy-by-default: users read their own raw rating; public sees derived aggregate only.
drop policy if exists "ratings_select_own" on public.ratings;
create policy "ratings_select_own"
  on public.ratings
  for select
  to authenticated
  using (auth.uid() = user_id);

-- P-02: Signed-in users can submit a rating only for published songs.
drop policy if exists "ratings_insert_own" on public.ratings;
create policy "ratings_insert_own"
  on public.ratings
  for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.songs s
      where s.id = song_id and s.status = 'published'
    )
  );

-- P-03: Users can edit only their own rating.
drop policy if exists "ratings_update_own" on public.ratings;
create policy "ratings_update_own"
  on public.ratings
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "ratings_delete_own" on public.ratings;
create policy "ratings_delete_own"
  on public.ratings
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- 7. Derived song rating aggregates (separate from raw ratings; ZERO client writes)
create table if not exists public.song_rating_aggregates (
  song_id uuid primary key references public.songs (id) on delete cascade,
  rating_count integer not null default 0 check (rating_count >= 0),
  rating_sum bigint not null default 0 check (rating_sum >= 0),
  average_score numeric(4, 2) check (average_score is null or (average_score >= 1 and average_score <= 10)),
  dist_1 integer not null default 0 check (dist_1 >= 0),
  dist_2 integer not null default 0 check (dist_2 >= 0),
  dist_3 integer not null default 0 check (dist_3 >= 0),
  dist_4 integer not null default 0 check (dist_4 >= 0),
  dist_5 integer not null default 0 check (dist_5 >= 0),
  dist_6 integer not null default 0 check (dist_6 >= 0),
  dist_7 integer not null default 0 check (dist_7 >= 0),
  dist_8 integer not null default 0 check (dist_8 >= 0),
  dist_9 integer not null default 0 check (dist_9 >= 0),
  dist_10 integer not null default 0 check (dist_10 >= 0),
  updated_at timestamptz not null default now()
);

alter table public.song_rating_aggregates enable row level security;

drop policy if exists "song_rating_aggregates_select_public" on public.song_rating_aggregates;
create policy "song_rating_aggregates_select_public"
  on public.song_rating_aggregates
  for select
  to anon, authenticated
  using (true);

-- Explicitly NO INSERT, UPDATE, or DELETE policies for clients on song_rating_aggregates.

-- 8. Transactional aggregate recomputation (always reconciles from raw ratings)
create or replace function public.refresh_song_rating_aggregate(_song_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Serialize concurrent refreshes for the same song.
  perform 1 from public.songs where id = _song_id for update;
  if not found then
    return;
  end if;

  insert into public.song_rating_aggregates (
    song_id,
    rating_count,
    rating_sum,
    average_score,
    dist_1, dist_2, dist_3, dist_4, dist_5,
    dist_6, dist_7, dist_8, dist_9, dist_10,
    updated_at
  )
  select
    _song_id,
    count(*)::integer,
    coalesce(sum(r.score), 0)::bigint,
    case when count(*) > 0 then round(avg(r.score)::numeric, 2) else null end,
    count(*) filter (where r.score = 1)::integer,
    count(*) filter (where r.score = 2)::integer,
    count(*) filter (where r.score = 3)::integer,
    count(*) filter (where r.score = 4)::integer,
    count(*) filter (where r.score = 5)::integer,
    count(*) filter (where r.score = 6)::integer,
    count(*) filter (where r.score = 7)::integer,
    count(*) filter (where r.score = 8)::integer,
    count(*) filter (where r.score = 9)::integer,
    count(*) filter (where r.score = 10)::integer,
    now()
  from public.ratings r
  where r.song_id = _song_id
  on conflict (song_id) do update
  set
    rating_count = excluded.rating_count,
    rating_sum = excluded.rating_sum,
    average_score = excluded.average_score,
    dist_1 = excluded.dist_1,
    dist_2 = excluded.dist_2,
    dist_3 = excluded.dist_3,
    dist_4 = excluded.dist_4,
    dist_5 = excluded.dist_5,
    dist_6 = excluded.dist_6,
    dist_7 = excluded.dist_7,
    dist_8 = excluded.dist_8,
    dist_9 = excluded.dist_9,
    dist_10 = excluded.dist_10,
    updated_at = excluded.updated_at;
end;
$$;

revoke all on function public.refresh_song_rating_aggregate(uuid) from public;

create or replace function public.handle_rating_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    perform public.refresh_song_rating_aggregate(old.song_id);
    return old;
  end if;

  if tg_op = 'UPDATE' and old.song_id is distinct from new.song_id then
    perform public.refresh_song_rating_aggregate(old.song_id);
  end if;

  perform public.refresh_song_rating_aggregate(new.song_id);
  return new;
end;
$$;

drop trigger if exists ratings_refresh_aggregate on public.ratings;
create trigger ratings_refresh_aggregate
  after insert or update or delete on public.ratings
  for each row
  execute function public.handle_rating_change();

-- 9. Trusted admin audit helper RPC (callable by admin/super_admin only; append-only)
create or replace function public.record_admin_audit(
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
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  ) then
    raise exception 'forbidden: admin role required' using errcode = '42501';
  end if;

  insert into public.audit_logs (actor_id, action, target_type, target_id, reason, metadata)
  values (auth.uid(), _action, _target_type, _target_id, _reason, coalesce(_metadata, '{}'::jsonb));
end;
$$;

revoke all on function public.record_admin_audit(text, text, text, text, jsonb) from public;
grant execute on function public.record_admin_audit(text, text, text, text, jsonb) to authenticated;

-- 10. Explicit table grants (defense in depth alongside RLS)
revoke all on public.artists from anon, authenticated;
grant select on public.artists to anon, authenticated;
grant insert, update, delete on public.artists to authenticated;

revoke all on public.songs from anon, authenticated;
grant select on public.songs to anon, authenticated;
grant insert, update, delete on public.songs to authenticated;

revoke all on public.song_artists from anon, authenticated;
grant select on public.song_artists to anon, authenticated;
grant insert, update, delete on public.song_artists to authenticated;

revoke all on public.song_external_links from anon, authenticated;
grant select on public.song_external_links to anon, authenticated;
grant insert, update, delete on public.song_external_links to authenticated;

revoke all on public.ratings from anon, authenticated;
grant select, insert, update, delete on public.ratings to authenticated;

revoke all on public.song_rating_aggregates from anon, authenticated;
grant select on public.song_rating_aggregates to anon, authenticated;
