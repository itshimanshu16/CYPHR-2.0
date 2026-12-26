-- Gate 3 Fix Migration: Split public SELECT policies for anon vs authenticated
-- Reason: public.has_role() is revoked from anon (least privilege). Combined policies calling
-- `status = 'published' OR public.has_role(...)` for `to anon, authenticated` threw
-- HTTP 401 "permission denied for function has_role" for unauthenticated visitors.

-- 1. artists
drop policy if exists "artists_select_published_or_admin" on public.artists;
drop policy if exists "artists_select_anon_published" on public.artists;
drop policy if exists "artists_select_auth_published_or_admin" on public.artists;

create policy "artists_select_anon_published"
  on public.artists
  for select
  to anon
  using (status = 'published');

create policy "artists_select_auth_published_or_admin"
  on public.artists
  for select
  to authenticated
  using (
    status = 'published'
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- 2. songs
drop policy if exists "songs_select_published_or_admin" on public.songs;
drop policy if exists "songs_select_anon_published" on public.songs;
drop policy if exists "songs_select_auth_published_or_admin" on public.songs;

create policy "songs_select_anon_published"
  on public.songs
  for select
  to anon
  using (status = 'published');

create policy "songs_select_auth_published_or_admin"
  on public.songs
  for select
  to authenticated
  using (
    status = 'published'
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- 3. song_artists
drop policy if exists "song_artists_select_public_or_admin" on public.song_artists;
drop policy if exists "song_artists_select_anon_published" on public.song_artists;
drop policy if exists "song_artists_select_auth_published_or_admin" on public.song_artists;

create policy "song_artists_select_anon_published"
  on public.song_artists
  for select
  to anon
  using (
    exists (
      select 1 from public.songs s
      where s.id = song_id and s.status = 'published'
    )
  );

create policy "song_artists_select_auth_published_or_admin"
  on public.song_artists
  for select
  to authenticated
  using (
    exists (
      select 1 from public.songs s
      where s.id = song_id and s.status = 'published'
    )
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- 4. song_external_links
drop policy if exists "song_links_select_public_or_admin" on public.song_external_links;
drop policy if exists "song_links_select_anon_published" on public.song_external_links;
drop policy if exists "song_links_select_auth_published_or_admin" on public.song_external_links;

create policy "song_links_select_anon_published"
  on public.song_external_links
  for select
  to anon
  using (
    exists (
      select 1 from public.songs s
      where s.id = song_id and s.status = 'published'
    )
  );

create policy "song_links_select_auth_published_or_admin"
  on public.song_external_links
  for select
  to authenticated
  using (
    exists (
      select 1 from public.songs s
      where s.id = song_id and s.status = 'published'
    )
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );
