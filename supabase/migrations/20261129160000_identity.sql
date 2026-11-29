-- Phase 1, milestone 1: identity.
-- profiles, profile_private (date of birth), user_roles, privacy_settings.
--
-- Access model:
--   * Browser clients (role "authenticated") can READ only their own rows and
--     UPDATE only a few harmless columns, enforced by column grants + RLS.
--   * Everything sensitive (username, account type, time zone, date of birth,
--     roles) changes only through SECURITY DEFINER functions that only the
--     server (service_role) may execute. Each function re-checks the rules.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.account_type as enum ('learner', 'client');
create type public.app_role as enum ('mentor', 'judge', 'admin');

-- ---------------------------------------------------------------------------
-- Shared trigger helpers
-- ---------------------------------------------------------------------------
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Age in whole years on a given day.
create or replace function private.age_in_years(p_dob date, p_on date default current_date)
returns integer
language sql
immutable
set search_path = ''
as $$
  select extract(year from age(p_on, p_dob))::integer;
$$;


-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique
    check (username ~ '^[a-z0-9_]{3,30}$'),
  display_name text
    check (char_length(btrim(display_name)) between 1 and 60),
  bio text
    check (char_length(bio) <= 500),
  avatar_path text
    check (avatar_path like id::text || '/%' and char_length(avatar_path) <= 200),
  account_type public.account_type not null default 'learner',
  timezone text not null default 'UTC',
  timezone_changed_at timestamptz,
  onboarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_onboarded_needs_username
    check (onboarded_at is null or username is not null)
);

comment on table public.profiles is
  'One row per user. Private: only the owner can read it. Public views come later (leaderboard, portfolio).';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();


-- ---------------------------------------------------------------------------
-- profile_private (date of birth). Never readable by other users.
-- ---------------------------------------------------------------------------
create table public.profile_private (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  date_of_birth date not null check (date_of_birth > date '1900-01-01'),
  dob_change_count smallint not null default 0 check (dob_change_count between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profile_private is
  'Sensitive personal data. Owner can read; only server functions write.';

create or replace function private.is_adult(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select private.age_in_years(pp.date_of_birth) >= 18
       from public.profile_private pp
      where pp.user_id = p_user),
    false
  );
$$;

-- Time zone must be a real IANA name; a client account requires an adult.
create or replace function private.validate_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = new.timezone) then
    raise exception 'invalid time zone: %', new.timezone using errcode = 'check_violation';
  end if;
  if new.account_type = 'client' and not private.is_adult(new.id) then
    raise exception 'client accounts require age 18 or over' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger profiles_validate
  before insert or update of timezone, account_type on public.profiles
  for each row execute function private.validate_profile();

create trigger profile_private_set_updated_at
  before update on public.profile_private
  for each row execute function private.set_updated_at();

create or replace function private.validate_profile_private()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.date_of_birth > current_date
     or private.age_in_years(new.date_of_birth) < 13 then
    raise exception 'users must be 13 or over' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger profile_private_validate
  before insert or update of date_of_birth on public.profile_private
  for each row execute function private.validate_profile_private();

-- ---------------------------------------------------------------------------
-- privacy_settings (private by default)
-- ---------------------------------------------------------------------------
create table public.privacy_settings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  leaderboard_visible boolean not null default false,
  updated_at timestamptz not null default now()
);

create index privacy_settings_leaderboard_idx
  on public.privacy_settings (user_id) where leaderboard_visible;

create trigger privacy_settings_set_updated_at
  before update on public.privacy_settings
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- user_roles (staff roles; never granted by sign-up)
-- ---------------------------------------------------------------------------
create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  granted_by uuid references auth.users (id) on delete set null,
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);

create index user_roles_role_idx on public.user_roles (role);

-- ---------------------------------------------------------------------------
-- New user → empty profile + private-by-default settings.
-- ---------------------------------------------------------------------------
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  insert into public.privacy_settings (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security and grants
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.profile_private enable row level security;
alter table public.privacy_settings enable row level security;
alter table public.user_roles enable row level security;

revoke all on public.profiles, public.profile_private, public.privacy_settings, public.user_roles
  from anon, authenticated;
grant all on public.profiles, public.profile_private, public.privacy_settings, public.user_roles
  to service_role;

-- profiles: read own row; change only display_name, bio, avatar_path.
grant select on public.profiles to authenticated;
grant update (display_name, bio, avatar_path) on public.profiles to authenticated;

create policy "profiles: owner can read"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "profiles: owner can update safe fields"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- profile_private: read own row only. No browser writes.
grant select on public.profile_private to authenticated;

create policy "profile_private: owner can read"
  on public.profile_private for select to authenticated
  using (user_id = (select auth.uid()));

-- privacy_settings: read own row; change only leaderboard_visible.
grant select on public.privacy_settings to authenticated;
grant update (leaderboard_visible) on public.privacy_settings to authenticated;

create policy "privacy_settings: owner can read"
  on public.privacy_settings for select to authenticated
  using (user_id = (select auth.uid()));

create policy "privacy_settings: owner can update"
  on public.privacy_settings for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- user_roles: read own roles only. No browser writes, ever.
grant select on public.user_roles to authenticated;

create policy "user_roles: owner can read"
  on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- has_role: does the CURRENT user have a role? (for later policies and UI)
-- ---------------------------------------------------------------------------
create or replace function public.has_role(p_role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
     where user_id = (select auth.uid()) and role = p_role
  );
$$;

revoke execute on function public.has_role(public.app_role) from public, anon;
grant execute on function public.has_role(public.app_role) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Server-only operations (service_role). Each is one transaction.
-- ---------------------------------------------------------------------------

-- Finish onboarding: username, display name, date of birth, time zone, account type.
create or replace function public.complete_onboarding(
  p_user uuid,
  p_username text,
  p_display_name text,
  p_date_of_birth date,
  p_timezone text,
  p_account_type public.account_type
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.profiles where id = p_user and onboarded_at is not null) then
    raise exception 'already onboarded' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.profiles where id = p_user) then
    raise exception 'profile not found' using errcode = 'no_data_found';
  end if;

  -- Validates age >= 13 (trigger).
  insert into public.profile_private (user_id, date_of_birth)
  values (p_user, p_date_of_birth)
  on conflict (user_id) do update set date_of_birth = excluded.date_of_birth;

  -- Validates time zone and client >= 18 (trigger), username format (check).
  update public.profiles
     set username = lower(p_username),
         display_name = nullif(btrim(p_display_name), ''),
         timezone = p_timezone,
         account_type = p_account_type,
         onboarded_at = now()
   where id = p_user;
end;
$$;

-- Change the saved time zone at most once per cooldown period.
create or replace function public.change_timezone(
  p_user uuid,
  p_timezone text,
  p_cooldown_days integer
)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_last timestamptz;
  v_current text;
begin
  if p_cooldown_days is null or p_cooldown_days < 0 then
    raise exception 'invalid cooldown' using errcode = 'invalid_parameter_value';
  end if;

  select timezone_changed_at, timezone into v_last, v_current
    from public.profiles where id = p_user for update;
  if not found then
    raise exception 'profile not found' using errcode = 'no_data_found';
  end if;
  if v_current = p_timezone then
    return v_last;
  end if;
  if v_last is not null and v_last > now() - make_interval(days => p_cooldown_days) then
    raise exception 'timezone_change_too_soon' using errcode = 'P0001',
      detail = (v_last + make_interval(days => p_cooldown_days))::text;
  end if;

  update public.profiles
     set timezone = p_timezone, timezone_changed_at = now()
   where id = p_user;
  return now();
end;
$$;

-- Grant or revoke a staff role. The actor must be an admin; written to audit_log.
create or replace function public.admin_set_role(
  p_actor uuid,
  p_target uuid,
  p_role public.app_role,
  p_grant boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.user_roles where user_id = p_actor and role = 'admin') then
    raise exception 'only admins can change roles' using errcode = 'insufficient_privilege';
  end if;
  if not exists (select 1 from auth.users where id = p_target) then
    raise exception 'user not found' using errcode = 'no_data_found';
  end if;
  if not p_grant and p_role = 'admin' and p_actor = p_target then
    raise exception 'admins cannot remove their own admin role' using errcode = 'P0001';
  end if;

  if p_grant then
    insert into public.user_roles (user_id, role, granted_by)
    values (p_target, p_role, p_actor)
    on conflict (user_id, role) do nothing;
  else
    delete from public.user_roles where user_id = p_target and role = p_role;
  end if;

  insert into public.audit_log (actor_id, action, target_type, target_id, details)
  values (
    p_actor,
    case when p_grant then 'role.granted' else 'role.revoked' end,
    'user',
    p_target::text,
    jsonb_build_object('role', p_role)
  );
end;
$$;

-- One-time bootstrap of the first admin, run by the owner with the secret key.
-- Refuses if any admin already exists.
create or replace function public.bootstrap_first_admin(p_email text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid;
begin
  if exists (select 1 from public.user_roles where role = 'admin') then
    raise exception 'an admin already exists' using errcode = 'P0001';
  end if;
  select id into v_user from auth.users where lower(email) = lower(p_email);
  if v_user is null then
    raise exception 'no user with that email' using errcode = 'no_data_found';
  end if;
  insert into public.user_roles (user_id, role, granted_by) values (v_user, 'admin', null);
  insert into public.audit_log (actor_id, action, target_type, target_id, details)
  values (null, 'role.bootstrap_admin', 'user', v_user::text, '{}'::jsonb);
  return v_user;
end;
$$;

revoke execute on function
  public.complete_onboarding(uuid, text, text, date, text, public.account_type),
  public.change_timezone(uuid, text, integer),
  public.admin_set_role(uuid, uuid, public.app_role, boolean),
  public.bootstrap_first_admin(text)
  from public, anon, authenticated;
grant execute on function
  public.complete_onboarding(uuid, text, text, date, text, public.account_type),
  public.change_timezone(uuid, text, integer),
  public.admin_set_role(uuid, uuid, public.app_role, boolean),
  public.bootstrap_first_admin(text)
  to service_role;

revoke execute on all functions in schema private from public, anon, authenticated;
