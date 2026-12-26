-- Gate 2 Migration 001: Identity, Protected Roles, Audit Log, and RLS
-- Target: Supabase PostgreSQL (apply to cypher-dev first; separate cypher-production later)
-- Security principle: Default-deny RLS. NEVER store roles or private emails in public.profiles.

-- 1. Role enum
do $$
begin
  create type public.app_role as enum ('user', 'moderator', 'admin', 'super_admin');
exception
  when duplicate_object then null;
end
$$;

-- 2. Shared updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- 3. Public user profiles (strictly public-safe fields; NO email, NO role/admin flags)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique check (
    username is null
    or (
      username = lower(username)
      and username ~ '^[a-z0-9_]{3,24}$'
    )
  ),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 60),
  avatar_url text check (
    avatar_url is null
    or (
      avatar_url ~ '^https://'
      and char_length(avatar_url) <= 500
    )
  ),
  bio text check (bio is null or char_length(bio) <= 280),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

alter table public.profiles enable row level security;

-- P-01: Public browsing allowed; profiles contain public-safe fields only
drop policy if exists "profiles_select_public" on public.profiles;
create policy "profiles_select_public"
  on public.profiles
  for select
  to anon, authenticated
  using (true);

-- Users can only edit their own profile row
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Explicitly no client INSERT or DELETE policies on public.profiles.
-- Rows are created strictly by the auth.users trigger (or service_role).

-- 4. Protected role assignments (completely separated from public.profiles)
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null default 'user',
  granted_at timestamptz not null default now(),
  granted_by uuid references auth.users (id) on delete set null,
  unique (user_id, role)
);

create index if not exists user_roles_user_id_idx on public.user_roles (user_id);

alter table public.user_roles enable row level security;

-- 5. Security-definer role check helper (immune to RLS recursion & search_path attacks)
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = _user_id
      and role = _role
  );
$$;

revoke all on function public.has_role(uuid, public.app_role) from public;
grant execute on function public.has_role(uuid, public.app_role) to authenticated;

drop policy if exists "user_roles_select_own_or_admin" on public.user_roles;
create policy "user_roles_select_own_or_admin"
  on public.user_roles
  for select
  to authenticated
  using (
    auth.uid() = user_id
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- Explicitly NO INSERT, UPDATE, or DELETE policies on public.user_roles for anon/authenticated.
-- Role elevation happens ONLY via trusted server/service_role or SQL migration/dashboard admin.

-- 6. Append-only audit log (admin/super_admin read only; no client writes)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users (id) on delete set null,
  action text not null check (char_length(btrim(action)) between 1 and 120),
  target_type text not null check (char_length(btrim(target_type)) between 1 and 80),
  target_id text check (target_id is null or char_length(target_id) <= 120),
  reason text check (reason is null or char_length(reason) <= 500),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_created_at_idx on public.audit_logs (created_at desc);
create index if not exists audit_logs_actor_id_idx on public.audit_logs (actor_id);

alter table public.audit_logs enable row level security;

drop policy if exists "audit_logs_select_admin" on public.audit_logs;
create policy "audit_logs_select_admin"
  on public.audit_logs
  for select
  to authenticated
  using (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- Explicitly NO INSERT, UPDATE, or DELETE policies for clients on public.audit_logs.

-- 7. Auto-provision safe profile + default 'user' role on new auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_display_name text;
begin
  -- Never fall back to the user's email address to avoid leaking PII publicly.
  v_display_name := coalesce(
    nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
    'Listener'
  );

  if char_length(v_display_name) > 60 then
    v_display_name := left(v_display_name, 60);
  end if;

  insert into public.profiles (id, display_name)
  values (new.id, v_display_name)
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'user')
  on conflict (user_id, role) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- 8. Explicit table grants (defense in depth alongside RLS)
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant update (username, display_name, avatar_url, bio) on public.profiles to authenticated;

revoke all on public.user_roles from anon, authenticated;
grant select on public.user_roles to authenticated;

revoke all on public.audit_logs from anon, authenticated;
grant select on public.audit_logs to authenticated;
