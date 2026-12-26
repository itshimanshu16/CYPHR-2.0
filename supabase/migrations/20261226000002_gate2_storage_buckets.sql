-- Gate 2 Migration 002: Storage Buckets and Least-Privilege Policies
-- Images only for user avatars; private bucket for moderation evidence.
-- No user audio/video upload buckets at launch.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'avatars',
    'avatars',
    true,
    2097152, -- 2 MiB
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'moderation-evidence',
    'moderation-evidence',
    false,
    10485760, -- 10 MiB
    array['image/jpeg', 'image/png', 'image/webp']
  )
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read for avatars bucket only
drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'avatars');

-- Users can only upload/update/delete inside their own "{auth.uid()}/..." folder prefix
drop policy if exists "avatars_owner_insert" on storage.objects;
create policy "avatars_owner_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_owner_update" on storage.objects;
create policy "avatars_owner_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_owner_delete" on storage.objects;
create policy "avatars_owner_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Private moderation-evidence bucket: moderators/admins only
drop policy if exists "moderation_evidence_staff_select" on storage.objects;
create policy "moderation_evidence_staff_select"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'moderation-evidence'
    and (
      public.has_role(auth.uid(), 'moderator')
      or public.has_role(auth.uid(), 'admin')
      or public.has_role(auth.uid(), 'super_admin')
    )
  );

drop policy if exists "moderation_evidence_staff_insert" on storage.objects;
create policy "moderation_evidence_staff_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'moderation-evidence'
    and (
      public.has_role(auth.uid(), 'moderator')
      or public.has_role(auth.uid(), 'admin')
      or public.has_role(auth.uid(), 'super_admin')
    )
  );
