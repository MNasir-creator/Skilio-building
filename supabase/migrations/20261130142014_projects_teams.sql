-- Phase 2: projects, rubric reviews, verified status, teams, invites, roles,
-- task board, chat, GitHub links, contributions, team XP and tiers.
--
-- Rules (docs/SPEC.md Phase 2 and §6.5, decisions 2026-11-30):
--   * Mentors (or admins) review submissions with the project's rubric. Each
--     criterion is scored 0-4; a pass needs >= pass_percent overall AND no zero.
--   * A reviewer never reviews their own work, work of a team they belong or ever
--     belonged to, work they contributed to, or a solo submission by a current
--     teammate. Enforced in review_submission(), not just in the UI.
--   * A passed review verifies the project. Personal XP (guided 200 / real-world
--     400) goes once to the solo submitter, or once to each team member with an
--     accepted contribution on that project. The team gets 500 team XP once, only
--     if at least 2 members have accepted contributions on it.
--   * Nobody accepts their own contribution. Chat earns nothing.
--   * Verified projects keep counting as 0 for medals until Phase 5 (one switch:
--     game setting medal.count_verified_projects).
--   * Every write that matters goes through service_role functions; members read
--     their team's data through RLS (which Realtime also uses for chat).

insert into public.game_settings (key, value, description) values
  ('team.max_members', '6', 'Most members a team can have'),
  ('team.min_contributors', '2', 'Members with accepted contributions needed for team XP'),
  ('team.invite_days', '7', 'Days an invite stays valid'),
  ('xp.team_project', '500', 'Team XP for a completed team project'),
  ('xp.team_hackathon', '300', 'Team XP for a valid hackathon submission (Phase 3)'),
  ('team.tier_bronze', '1000', 'Team XP for the Bronze tier'),
  ('team.tier_silver', '5000', 'Team XP for the Silver tier'),
  ('team.tier_gold', '15000', 'Team XP for the Gold tier'),
  ('medal.count_verified_projects', '0', '1 = verified projects count toward medals (Phase 5)')
on conflict (key) do nothing;

create type public.project_kind as enum ('guided', 'real_world');
create type public.project_submission_status as enum ('submitted', 'passed', 'failed');
create type public.team_role as enum ('owner', 'maintainer', 'member');
create type public.invite_status as enum ('pending', 'accepted', 'declined', 'revoked');
create type public.task_status as enum ('todo', 'doing', 'done');
create type public.contribution_status as enum ('pending', 'accepted', 'rejected');
create type public.team_tier as enum ('none', 'bronze', 'silver', 'gold');

-- A GitHub repository web address: https://github.com/<owner>/<repo>
create or replace function private.is_github_repo_url(p_url text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select p_url ~ '^https://github\.com/[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})/[A-Za-z0-9._-]{1,100}/?$'
     and p_url !~ '/\.\.?/?$';
$$;

-- ---------------------------------------------------------------------------
-- Projects and rubrics
-- ---------------------------------------------------------------------------
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  summary text not null default '' check (char_length(summary) <= 300),
  kind public.project_kind not null,
  brief_md text not null default '' check (char_length(brief_md) <= 30000),
  team_allowed boolean not null default false,
  pass_percent smallint not null default 70 check (pass_percent between 1 and 100),
  skill_id uuid references public.skills (id) on delete set null,
  position integer not null default 0,
  status public.content_status not null default 'draft',
  is_sample boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.project_steps (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  position integer not null,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  body_md text not null default '' check (char_length(body_md) <= 10000),
  unique (project_id, position)
);

create table public.rubric_criteria (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  position integer not null,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  description text not null default '' check (char_length(description) <= 1000),
  weight smallint not null default 1 check (weight between 1 and 10),
  unique (project_id, position)
);

-- ---------------------------------------------------------------------------
-- Teams
-- ---------------------------------------------------------------------------
create table public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 60),
  description text not null default '' check (char_length(description) <= 500),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One row per person who ever joined. left_at set = former member (kept so a
-- former member can never review the team's work).
create table public.team_members (
  team_id uuid not null references public.teams (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.team_role not null default 'member',
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  primary key (team_id, user_id)
);
create unique index team_members_one_owner on public.team_members (team_id) where role = 'owner' and left_at is null;
create index team_members_user_idx on public.team_members (user_id) where left_at is null;

create table public.team_invites (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  invited_user uuid references auth.users (id) on delete cascade,   -- username invite
  token_hash text unique check (token_hash ~ '^[0-9a-f]{64}$'),      -- link invite (sha256 of token)
  created_by uuid references auth.users (id) on delete set null,
  status public.invite_status not null default 'pending',
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  check ((invited_user is null) <> (token_hash is null))
);
create unique index team_invites_one_pending on public.team_invites (team_id, invited_user)
  where status = 'pending' and invited_user is not null;
create index team_invites_user_idx on public.team_invites (invited_user) where status = 'pending';

create table public.team_tasks (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 140),
  description text not null default '' check (char_length(description) <= 2000),
  status public.task_status not null default 'todo',
  assignee_id uuid references auth.users (id) on delete set null,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index team_tasks_team_idx on public.team_tasks (team_id, status, created_at);

create table public.team_messages (
  id bigint generated always as identity primary key,
  team_id uuid not null references public.teams (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index team_messages_team_idx on public.team_messages (team_id, created_at desc);

create table public.team_repos (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  project_id uuid references public.projects (id) on delete set null,
  url text not null check (private.is_github_repo_url(url)),
  added_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (team_id, url)
);

create table public.contributions (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 140),
  description text not null default '' check (char_length(description) <= 2000),
  link text check (link is null or private.is_github_repo_url(regexp_replace(link, '/(pull|commit|issues|tree|blob)/.*$', ''))),
  status public.contribution_status not null default 'pending',
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index contributions_team_project_idx on public.contributions (team_id, project_id, status);

-- ---------------------------------------------------------------------------
-- Submissions, reviews and completions
-- ---------------------------------------------------------------------------
create table public.project_submissions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,   -- who submitted
  team_id uuid references public.teams (id) on delete cascade,          -- null = solo
  repo_url text not null check (private.is_github_repo_url(repo_url)),
  notes text not null default '' check (char_length(notes) <= 4000),
  status public.project_submission_status not null default 'submitted',
  score_percent smallint,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
-- One open submission per learner (solo) or per team for a project.
create unique index project_submissions_open_solo on public.project_submissions (project_id, user_id)
  where status = 'submitted' and team_id is null;
create unique index project_submissions_open_team on public.project_submissions (project_id, team_id)
  where status = 'submitted' and team_id is not null;
create index project_submissions_queue_idx on public.project_submissions (status, created_at);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique references public.project_submissions (id) on delete cascade,
  reviewer_id uuid references auth.users (id) on delete set null,
  passed boolean not null,
  score_percent smallint not null check (score_percent between 0 and 100),
  comments text not null default '' check (char_length(comments) <= 4000),
  created_at timestamptz not null default now()
);

create table public.review_scores (
  review_id uuid not null references public.reviews (id) on delete cascade,
  criterion_id uuid not null references public.rubric_criteria (id) on delete cascade,
  score smallint not null check (score between 0 and 4),
  comment text not null default '' check (char_length(comment) <= 1000),
  primary key (review_id, criterion_id)
);

-- Verified projects, per learner and per team.
create table public.project_completions (
  user_id uuid not null references auth.users (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  submission_id uuid references public.project_submissions (id) on delete set null,
  verified_at timestamptz not null default now(),
  primary key (user_id, project_id)
);

create table public.team_project_completions (
  team_id uuid not null references public.teams (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  submission_id uuid references public.project_submissions (id) on delete set null,
  verified_at timestamptz not null default now(),
  primary key (team_id, project_id)
);

-- ---------------------------------------------------------------------------
-- Team XP: append-only ledger + cache (same pattern as xp_ledger)
-- ---------------------------------------------------------------------------
create table public.team_xp_ledger (
  id bigint generated always as identity primary key,
  team_id uuid not null references public.teams (id) on delete cascade,
  amount integer not null check (amount > 0 and amount <= 100000),
  source_type text not null check (source_type in ('team_project', 'hackathon')),
  source_id uuid,
  idempotency_key text not null unique check (char_length(idempotency_key) <= 200),
  created_at timestamptz not null default now()
);

create or replace function private.team_xp_ledger_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' and not exists (select 1 from public.teams where id = old.team_id) then
    return old;   -- the team itself was deleted
  end if;
  raise exception 'table public.team_xp_ledger is append-only' using errcode = '42501';
end;
$$;
create trigger team_xp_ledger_no_update_delete
  before update or delete on public.team_xp_ledger
  for each row execute function private.team_xp_ledger_guard();
create trigger team_xp_ledger_no_truncate
  before truncate on public.team_xp_ledger
  for each statement execute function private.reject_modification();

create table public.team_stats (
  team_id uuid primary key references public.teams (id) on delete cascade,
  total_xp integer not null default 0 check (total_xp >= 0),
  tier public.team_tier not null default 'none',
  updated_at timestamptz not null default now()
);

-- Reviews are history.
create trigger reviews_append_only before update on public.reviews
  for each row execute function private.reject_modification();

do $$
declare t text;
begin
  foreach t in array array['projects', 'teams', 'team_tasks'] loop
    execute format(
      'create trigger %1$s_set_updated_at before update on public.%1$s for each row execute function private.set_updated_at()', t);
  end loop;
end;
$$;
create trigger projects_set_published_at
  before insert or update of status on public.projects
  for each row execute function private.set_published_at();

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function private.team_role_of(p_team uuid, p_user uuid)
returns public.team_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.team_members where team_id = p_team and user_id = p_user and left_at is null;
$$;

-- Used by RLS policies: is the signed-in user a current member of this team?
create or replace function private.is_team_member(p_team uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.team_members
     where team_id = p_team and user_id = (select auth.uid()) and left_at is null);
$$;

create or replace function private.is_team_manager(p_team uuid, p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(private.team_role_of(p_team, p_user) in ('owner', 'maintainer'), false);
$$;

create or replace function private.team_tier_for(p_xp integer)
returns public.team_tier
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when p_xp >= private.setting_int('team.tier_gold') then 'gold'::public.team_tier
    when p_xp >= private.setting_int('team.tier_silver') then 'silver'::public.team_tier
    when p_xp >= private.setting_int('team.tier_bronze') then 'bronze'::public.team_tier
    else 'none'::public.team_tier end;
$$;

-- The only way team XP is added. Returns true if this key was new.
create or replace function private.award_team_xp(
  p_team uuid, p_amount integer, p_source text, p_source_id uuid, p_key text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id bigint;
begin
  if p_amount is null or p_amount <= 0 then
    return false;
  end if;
  insert into public.team_stats (team_id) values (p_team) on conflict do nothing;
  perform 1 from public.team_stats where team_id = p_team for update;
  insert into public.team_xp_ledger (team_id, amount, source_type, source_id, idempotency_key)
  values (p_team, p_amount, p_source, p_source_id, p_key)
  on conflict (idempotency_key) do nothing
  returning id into v_id;
  if v_id is null then
    return false;
  end if;
  update public.team_stats
     set total_xp = total_xp + p_amount,
         tier = private.team_tier_for(total_xp + p_amount),
         updated_at = now()
   where team_id = p_team;
  return true;
end;
$$;

create or replace function public.rebuild_team_stats(p_team uuid)
returns public.team_stats
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_total integer;
  v_row public.team_stats;
begin
  insert into public.team_stats (team_id) values (p_team) on conflict do nothing;
  select coalesce(sum(amount), 0) into v_total from public.team_xp_ledger where team_id = p_team;
  update public.team_stats
     set total_xp = v_total, tier = private.team_tier_for(v_total), updated_at = now()
   where team_id = p_team
  returning * into v_row;
  return v_row;
end;
$$;

-- Verified projects count toward medals only once switched on (Phase 5).
create or replace function private.verified_project_count(p_user uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select case when coalesce(private.setting_int('medal.count_verified_projects'), 0) = 1
              then (select count(*)::integer from public.project_completions where user_id = p_user)
              else 0 end;
$$;

-- Why a reviewer may not review a submission (null = allowed).
create or replace function private.review_conflict(p_reviewer uuid, p_submission uuid)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  s public.project_submissions;
begin
  select * into s from public.project_submissions where id = p_submission;
  if s.id is null then
    return 'not_found';
  end if;
  if s.user_id = p_reviewer then
    return 'own_work';
  end if;
  if s.team_id is not null and exists (
    select 1 from public.team_members where team_id = s.team_id and user_id = p_reviewer
  ) then
    return 'own_team';   -- current or former member
  end if;
  if exists (
    select 1 from public.contributions
     where user_id = p_reviewer and project_id = s.project_id
       and (s.team_id is null or team_id = s.team_id)
  ) then
    return 'contributed';
  end if;
  if s.team_id is null and exists (
    select 1 from public.team_members a
      join public.team_members b on b.team_id = a.team_id
     where a.user_id = p_reviewer and b.user_id = s.user_id
       and a.left_at is null and b.left_at is null
  ) then
    return 'teammate';
  end if;
  return null;
end;
$$;

-- ---------------------------------------------------------------------------
-- Team operations (service_role only; the server checks the session first)
-- ---------------------------------------------------------------------------
create or replace function public.create_team(p_user uuid, p_name text, p_description text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_team uuid;
begin
  if not exists (select 1 from public.profiles where id = p_user and onboarded_at is not null) then
    raise exception 'not_onboarded' using errcode = 'P0001';
  end if;
  insert into public.teams (name, description, created_by)
  values (btrim(p_name), coalesce(btrim(p_description), ''), p_user)
  returning id into v_team;
  insert into public.team_members (team_id, user_id, role) values (v_team, p_user, 'owner');
  insert into public.team_stats (team_id) values (v_team);
  return v_team;
end;
$$;

create or replace function private.team_has_room(p_team uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select count(*) from public.team_members where team_id = p_team and left_at is null)
         < private.setting_int('team.max_members');
$$;

create or replace function private.join_team(p_team uuid, p_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform 1 from public.teams where id = p_team for update;   -- serialise joins (size limit)
  if private.team_role_of(p_team, p_user) is not null then
    raise exception 'already_member' using errcode = 'P0001';
  end if;
  if not private.team_has_room(p_team) then
    raise exception 'team_full' using errcode = 'P0001';
  end if;
  insert into public.team_members (team_id, user_id, role) values (p_team, p_user, 'member')
  on conflict (team_id, user_id) do update set role = 'member', left_at = null, joined_at = now();
end;
$$;

create or replace function public.invite_by_username(p_actor uuid, p_team uuid, p_username text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_target uuid;
  v_invite uuid;
begin
  if not private.is_team_manager(p_team, p_actor) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  select id into v_target from public.profiles
   where username = lower(btrim(p_username)) and onboarded_at is not null;
  if v_target is null then
    raise exception 'user_not_found' using errcode = 'P0002';
  end if;
  if private.team_role_of(p_team, v_target) is not null then
    raise exception 'already_member' using errcode = 'P0001';
  end if;
  if not private.team_has_room(p_team) then
    raise exception 'team_full' using errcode = 'P0001';
  end if;
  insert into public.team_invites (team_id, invited_user, created_by, expires_at)
  values (p_team, v_target, p_actor, now() + make_interval(days => private.setting_int('team.invite_days')))
  on conflict (team_id, invited_user) where status = 'pending' and invited_user is not null
  do update set expires_at = excluded.expires_at, created_by = excluded.created_by
  returning id into v_invite;
  return v_invite;
end;
$$;

create or replace function public.create_invite_link(p_actor uuid, p_team uuid, p_token_hash text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invite uuid;
begin
  if not private.is_team_manager(p_team, p_actor) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  -- One active link per team: older links stop working.
  update public.team_invites set status = 'revoked', responded_at = now()
   where team_id = p_team and token_hash is not null and status = 'pending';
  insert into public.team_invites (team_id, token_hash, created_by, expires_at)
  values (p_team, p_token_hash, p_actor, now() + make_interval(days => private.setting_int('team.invite_days')))
  returning id into v_invite;
  return v_invite;
end;
$$;

create or replace function public.respond_to_invite(p_user uuid, p_invite uuid, p_accept boolean)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  i public.team_invites;
begin
  select * into i from public.team_invites where id = p_invite for update;
  if i.id is null or i.invited_user is distinct from p_user or i.status <> 'pending' then
    raise exception 'invite_not_found' using errcode = 'P0002';
  end if;
  if i.expires_at < now() then
    raise exception 'invite_expired' using errcode = 'P0001';
  end if;
  if p_accept then
    perform private.join_team(i.team_id, p_user);
  end if;
  update public.team_invites
     set status = case when p_accept then 'accepted' else 'declined' end::public.invite_status,
         responded_at = now()
   where id = i.id;
  return i.team_id;
end;
$$;

-- A link can be used by several people until it expires or is replaced.
create or replace function public.join_by_link(p_user uuid, p_token_hash text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  i public.team_invites;
begin
  if not exists (select 1 from public.profiles where id = p_user and onboarded_at is not null) then
    raise exception 'not_onboarded' using errcode = 'P0001';
  end if;
  select * into i from public.team_invites where token_hash = p_token_hash;
  if i.id is null or i.status <> 'pending' then
    raise exception 'invite_not_found' using errcode = 'P0002';
  end if;
  if i.expires_at < now() then
    raise exception 'invite_expired' using errcode = 'P0001';
  end if;
  perform private.join_team(i.team_id, p_user);
  return i.team_id;
end;
$$;

create or replace function public.set_team_role(p_actor uuid, p_team uuid, p_user uuid, p_role public.team_role)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if private.team_role_of(p_team, p_actor) is distinct from 'owner' then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_actor = p_user or private.team_role_of(p_team, p_user) is null then
    raise exception 'invalid_member' using errcode = 'P0001';
  end if;
  if p_role = 'owner' then
    -- Hand over ownership: the old owner becomes a maintainer.
    update public.team_members set role = 'maintainer' where team_id = p_team and user_id = p_actor;
  end if;
  update public.team_members set role = p_role where team_id = p_team and user_id = p_user and left_at is null;
end;
$$;

create or replace function public.remove_team_member(p_actor uuid, p_team uuid, p_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor public.team_role := private.team_role_of(p_team, p_actor);
  v_target public.team_role := private.team_role_of(p_team, p_user);
begin
  if v_target is null then
    raise exception 'invalid_member' using errcode = 'P0001';
  end if;
  if p_actor = p_user then
    if v_target = 'owner' and exists (
      select 1 from public.team_members where team_id = p_team and left_at is null and user_id <> p_user
    ) then
      raise exception 'owner_must_hand_over' using errcode = 'P0001';
    end if;
  elsif not (v_actor = 'owner' or (v_actor = 'maintainer' and v_target = 'member')) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  update public.team_members set left_at = now(), role = 'member'
   where team_id = p_team and user_id = p_user;
  update public.team_tasks set assignee_id = null where team_id = p_team and assignee_id = p_user;
end;
$$;

create or replace function public.send_team_message(p_user uuid, p_team uuid, p_body text)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id bigint;
begin
  if private.team_role_of(p_team, p_user) is null then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  insert into public.team_messages (team_id, user_id, body) values (p_team, p_user, btrim(p_body))
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.review_contribution(p_actor uuid, p_contribution uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  c public.contributions;
begin
  select * into c from public.contributions where id = p_contribution for update;
  if c.id is null or c.status <> 'pending' then
    raise exception 'contribution_not_pending' using errcode = 'P0002';
  end if;
  if not private.is_team_manager(c.team_id, p_actor) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if c.user_id = p_actor then
    raise exception 'own_contribution' using errcode = 'P0001';
  end if;
  update public.contributions
     set status = case when p_accept then 'accepted' else 'rejected' end::public.contribution_status,
         reviewed_by = p_actor, reviewed_at = now()
   where id = c.id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Project submission and review
-- ---------------------------------------------------------------------------
create or replace function public.submit_project(
  p_user uuid, p_project uuid, p_team uuid, p_repo_url text, p_notes text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  p public.projects;
  v_id uuid;
begin
  select * into p from public.projects where id = p_project and status = 'published';
  if p.id is null then
    raise exception 'project_not_found' using errcode = 'P0002';
  end if;
  if p_team is not null then
    if not p.team_allowed then
      raise exception 'solo_project' using errcode = 'P0001';
    end if;
    if not private.is_team_manager(p_team, p_user) then
      raise exception 'not_allowed' using errcode = '42501';
    end if;
    if exists (select 1 from public.team_project_completions where team_id = p_team and project_id = p_project) then
      raise exception 'already_verified' using errcode = 'P0001';
    end if;
  elsif exists (select 1 from public.project_completions where user_id = p_user and project_id = p_project) then
    raise exception 'already_verified' using errcode = 'P0001';
  end if;
  begin
    insert into public.project_submissions (project_id, user_id, team_id, repo_url, notes)
    values (p_project, p_user, p_team, btrim(p_repo_url), coalesce(btrim(p_notes), ''))
    returning id into v_id;
  exception when unique_violation then
    raise exception 'submission_open' using errcode = 'P0001';
  end;
  return v_id;
end;
$$;

-- p_scores: {"<criterion_id>": {"score": 0-4, "comment": "..."}, ...} — every criterion.
create or replace function public.review_submission(
  p_reviewer uuid, p_submission uuid, p_scores jsonb, p_comments text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.project_submissions;
  p public.projects;
  v_conflict text;
  v_review uuid;
  v_total integer := 0;
  v_max integer := 0;
  v_zero boolean := false;
  v_count integer := 0;
  v_percent smallint;
  v_passed boolean;
  v_xp integer;
  v_source public.xp_source;
  v_contributors uuid[];
  r record;
  v_score integer;
begin
  if not exists (select 1 from public.user_roles where user_id = p_reviewer and role in ('mentor', 'admin')) then
    raise exception 'not_a_reviewer' using errcode = '42501';
  end if;
  select * into s from public.project_submissions where id = p_submission for update;
  if s.id is null or s.status <> 'submitted' then
    raise exception 'submission_not_open' using errcode = 'P0002';
  end if;
  v_conflict := private.review_conflict(p_reviewer, p_submission);
  if v_conflict is not null then
    raise exception 'review_conflict' using errcode = '42501', detail = v_conflict;
  end if;
  select * into p from public.projects where id = s.project_id;
  if p_scores is null or jsonb_typeof(p_scores) <> 'object' then
    raise exception 'invalid_scores' using errcode = 'invalid_parameter_value';
  end if;

  -- Validate every criterion and total the scores before writing anything.
  for r in select id, weight from public.rubric_criteria where project_id = p.id order by position loop
    v_count := v_count + 1;
    if jsonb_typeof(p_scores -> r.id::text -> 'score') is distinct from 'number' then
      raise exception 'missing_score' using errcode = 'invalid_parameter_value', detail = r.id::text;
    end if;
    v_score := (p_scores -> r.id::text ->> 'score')::numeric;
    if v_score::numeric <> (p_scores -> r.id::text ->> 'score')::numeric or v_score < 0 or v_score > 4 then
      raise exception 'invalid_score' using errcode = 'invalid_parameter_value';
    end if;
    v_total := v_total + v_score * r.weight;
    v_max := v_max + 4 * r.weight;
    if v_score = 0 then v_zero := true; end if;
  end loop;
  if v_count = 0 then
    raise exception 'project_has_no_rubric' using errcode = 'P0001';
  end if;

  v_percent := floor(100.0 * v_total / v_max);
  v_passed := v_percent >= p.pass_percent and not v_zero;

  -- The review is written once, with its final result (reviews are never edited).
  insert into public.reviews (submission_id, reviewer_id, passed, score_percent, comments)
  values (s.id, p_reviewer, v_passed, v_percent, left(coalesce(btrim(p_comments), ''), 4000))
  returning id into v_review;
  insert into public.review_scores (review_id, criterion_id, score, comment)
  select v_review, c.id, (p_scores -> c.id::text ->> 'score')::smallint,
         left(coalesce(p_scores -> c.id::text ->> 'comment', ''), 1000)
    from public.rubric_criteria c
   where c.project_id = p.id;

  update public.project_submissions
     set status = case when v_passed then 'passed' else 'failed' end::public.project_submission_status,
         score_percent = v_percent, reviewed_at = now()
   where id = s.id;

  if v_passed then
    v_xp := private.setting_int(case when p.kind = 'guided' then 'xp.guided_project' else 'xp.real_project' end);
    v_source := case when p.kind = 'guided' then 'guided_project' else 'real_project' end::public.xp_source;
    if s.team_id is null then
      insert into public.project_completions (user_id, project_id, submission_id)
      values (s.user_id, p.id, s.id) on conflict do nothing;
      perform private.award_xp(s.user_id, v_xp, v_source, p.id, p.skill_id,
                               format('project:%s:%s', p.id, s.user_id));
    else
      insert into public.team_project_completions (team_id, project_id, submission_id)
      values (s.team_id, p.id, s.id) on conflict do nothing;
      select array_agg(distinct c.user_id) into v_contributors
        from public.contributions c
       where c.team_id = s.team_id and c.project_id = p.id and c.status = 'accepted';
      v_contributors := coalesce(v_contributors, '{}');
      for r in select unnest(v_contributors) as uid loop
        insert into public.project_completions (user_id, project_id, submission_id)
        values (r.uid, p.id, s.id) on conflict do nothing;
        perform private.award_xp(r.uid, v_xp, v_source, p.id, p.skill_id,
                                 format('project:%s:%s', p.id, r.uid));
      end loop;
      if cardinality(v_contributors) >= private.setting_int('team.min_contributors') then
        perform private.award_team_xp(s.team_id, private.setting_int('xp.team_project'), 'team_project', p.id,
                                      format('teamproject:%s:%s', s.team_id, p.id));
      end if;
    end if;
  end if;

  return jsonb_build_object('review_id', v_review, 'passed', v_passed, 'score_percent', v_percent);
end;
$$;

-- Open submissions this reviewer may review (conflicts are never listed).
create or replace function public.review_queue(p_reviewer uuid)
returns table (
  submission_id uuid, project_title text, project_kind public.project_kind, team_name text,
  submitter_username text, repo_url text, created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select s.id, p.title, p.kind, t.name, pr.username, s.repo_url, s.created_at
    from public.project_submissions s
    join public.projects p on p.id = s.project_id
    left join public.teams t on t.id = s.team_id
    left join public.profiles pr on pr.id = s.user_id
   where s.status = 'submitted'
     and exists (select 1 from public.user_roles where user_id = p_reviewer and role in ('mentor', 'admin'))
     and private.review_conflict(p_reviewer, s.id) is null
   order by s.created_at;
$$;

-- Team roster for members (profiles are private, so members read names through this).
create or replace function public.team_roster(p_team uuid)
returns table (user_id uuid, username text, display_name text, role public.team_role, joined_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select m.user_id, p.username, p.display_name, m.role, m.joined_at
    from public.team_members m
    join public.profiles p on p.id = m.user_id
   where m.team_id = p_team and m.left_at is null
     and private.is_team_member(p_team)
   order by case m.role when 'owner' then 0 when 'maintainer' then 1 else 2 end, m.joined_at;
$$;

-- ---------------------------------------------------------------------------
-- RLS and grants
-- ---------------------------------------------------------------------------
alter table public.projects enable row level security;
alter table public.project_steps enable row level security;
alter table public.rubric_criteria enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.team_invites enable row level security;
alter table public.team_tasks enable row level security;
alter table public.team_messages enable row level security;
alter table public.team_repos enable row level security;
alter table public.contributions enable row level security;
alter table public.project_submissions enable row level security;
alter table public.reviews enable row level security;
alter table public.review_scores enable row level security;
alter table public.project_completions enable row level security;
alter table public.team_project_completions enable row level security;
alter table public.team_xp_ledger enable row level security;
alter table public.team_stats enable row level security;

revoke all on
  public.projects, public.project_steps, public.rubric_criteria, public.teams, public.team_members,
  public.team_invites, public.team_tasks, public.team_messages, public.team_repos, public.contributions,
  public.project_submissions, public.reviews, public.review_scores, public.project_completions,
  public.team_project_completions, public.team_xp_ledger, public.team_stats
  from anon, authenticated;
grant all on
  public.projects, public.project_steps, public.rubric_criteria, public.teams, public.team_members,
  public.team_invites, public.team_tasks, public.team_messages, public.team_repos, public.contributions,
  public.project_submissions, public.reviews, public.review_scores, public.project_completions,
  public.team_project_completions, public.team_stats
  to service_role;
grant select, insert on public.team_xp_ledger to service_role;

-- Published projects, their steps and rubrics are public (signed in or not).
grant select on public.projects, public.project_steps, public.rubric_criteria to anon, authenticated;
create policy "projects: published are public" on public.projects for select to anon, authenticated
  using (status = 'published');
create policy "project_steps: of published projects" on public.project_steps for select to anon, authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.status = 'published'));
create policy "rubric_criteria: of published projects" on public.rubric_criteria for select to anon, authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.status = 'published'));

-- Team data: current members only.
grant select on public.teams, public.team_members, public.team_tasks, public.team_messages,
  public.team_repos, public.contributions, public.team_stats, public.team_xp_ledger,
  public.team_project_completions to authenticated;
create policy "teams: members read" on public.teams for select to authenticated
  using ((select private.is_team_member(id)));
create policy "team_members: members read" on public.team_members for select to authenticated
  using ((select private.is_team_member(team_id)));
create policy "team_tasks: members read" on public.team_tasks for select to authenticated
  using ((select private.is_team_member(team_id)));
create policy "team_messages: members read" on public.team_messages for select to authenticated
  using ((select private.is_team_member(team_id)));
create policy "team_repos: members read" on public.team_repos for select to authenticated
  using ((select private.is_team_member(team_id)));
create policy "contributions: members read" on public.contributions for select to authenticated
  using ((select private.is_team_member(team_id)));
create policy "team_stats: members read" on public.team_stats for select to authenticated
  using ((select private.is_team_member(team_id)));
create policy "team_xp_ledger: members read" on public.team_xp_ledger for select to authenticated
  using ((select private.is_team_member(team_id)));
create policy "team_project_completions: members read" on public.team_project_completions for select to authenticated
  using ((select private.is_team_member(team_id)));

-- Members manage the task board directly (RLS-checked); every column is plain data.
grant insert (team_id, title, description, status, assignee_id, created_by),
  update (title, description, status, assignee_id), delete
  on public.team_tasks to authenticated;
create policy "team_tasks: members add" on public.team_tasks for insert to authenticated
  with check ((select private.is_team_member(team_id)) and created_by = (select auth.uid())
              and (assignee_id is null or private.team_role_of(team_id, assignee_id) is not null));
create policy "team_tasks: members edit" on public.team_tasks for update to authenticated
  using ((select private.is_team_member(team_id)))
  with check ((select private.is_team_member(team_id))
              and (assignee_id is null or private.team_role_of(team_id, assignee_id) is not null));
create policy "team_tasks: creator or managers delete" on public.team_tasks for delete to authenticated
  using ((select private.is_team_member(team_id))
         and (created_by = (select auth.uid()) or private.is_team_manager(team_id, (select auth.uid()))));

-- Members add GitHub links (URL checked by the table); adder or managers remove them.
grant insert (team_id, project_id, url, added_by), delete on public.team_repos to authenticated;
create policy "team_repos: members add" on public.team_repos for insert to authenticated
  with check ((select private.is_team_member(team_id)) and added_by = (select auth.uid()));
create policy "team_repos: adder or managers remove" on public.team_repos for delete to authenticated
  using ((select private.is_team_member(team_id))
         and (added_by = (select auth.uid()) or private.is_team_manager(team_id, (select auth.uid()))));

-- Members log their own contributions; only review_contribution() changes status.
grant insert (team_id, project_id, user_id, title, description, link) on public.contributions to authenticated;
create policy "contributions: members log their own" on public.contributions for insert to authenticated
  with check ((select private.is_team_member(team_id)) and user_id = (select auth.uid()));

-- Learners see their own invites, submissions, reviews and verified projects.
grant select on public.team_invites, public.project_submissions, public.reviews, public.review_scores,
  public.project_completions to authenticated;
create policy "team_invites: invitee or managers read" on public.team_invites for select to authenticated
  using (invited_user = (select auth.uid()) or private.is_team_manager(team_id, (select auth.uid())));
create policy "project_submissions: submitter or team reads" on public.project_submissions for select to authenticated
  using (user_id = (select auth.uid()) or (team_id is not null and (select private.is_team_member(team_id))));
create policy "reviews: of own submissions" on public.reviews for select to authenticated
  using (exists (select 1 from public.project_submissions s where s.id = submission_id
                  and (s.user_id = (select auth.uid()) or (s.team_id is not null and private.is_team_member(s.team_id)))));
create policy "review_scores: of own submissions" on public.review_scores for select to authenticated
  using (exists (select 1 from public.reviews r join public.project_submissions s on s.id = r.submission_id
                  where r.id = review_id
                    and (s.user_id = (select auth.uid()) or (s.team_id is not null and private.is_team_member(s.team_id)))));
create policy "project_completions: owner reads" on public.project_completions for select to authenticated
  using (user_id = (select auth.uid()));

-- Functions -----------------------------------------------------------------
revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.lesson_is_public(uuid), private.course_is_public(uuid)
  to anon, authenticated;
-- Used inside RLS policies, so signed-in users need EXECUTE (they only reveal the caller's own membership).
grant execute on function private.is_team_member(uuid), private.is_team_manager(uuid, uuid),
  private.team_role_of(uuid, uuid) to authenticated;
-- Table CHECK constraints call this, so anyone allowed to insert needs it (it only checks a URL).
grant execute on function private.is_github_repo_url(text) to authenticated, service_role;

revoke execute on function
  public.create_team(uuid, text, text), public.invite_by_username(uuid, uuid, text),
  public.create_invite_link(uuid, uuid, text), public.respond_to_invite(uuid, uuid, boolean),
  public.join_by_link(uuid, text), public.set_team_role(uuid, uuid, uuid, public.team_role),
  public.remove_team_member(uuid, uuid, uuid), public.send_team_message(uuid, uuid, text),
  public.review_contribution(uuid, uuid, boolean), public.submit_project(uuid, uuid, uuid, text, text),
  public.review_submission(uuid, uuid, jsonb, text), public.rebuild_team_stats(uuid),
  public.team_roster(uuid), public.review_queue(uuid)
  from public, anon, authenticated;
grant execute on function
  public.create_team(uuid, text, text), public.invite_by_username(uuid, uuid, text),
  public.create_invite_link(uuid, uuid, text), public.respond_to_invite(uuid, uuid, boolean),
  public.join_by_link(uuid, text), public.set_team_role(uuid, uuid, uuid, public.team_role),
  public.remove_team_member(uuid, uuid, uuid), public.send_team_message(uuid, uuid, text),
  public.review_contribution(uuid, uuid, boolean), public.submit_project(uuid, uuid, uuid, text, text),
  public.review_submission(uuid, uuid, jsonb, text), public.rebuild_team_stats(uuid),
  public.team_roster(uuid), public.review_queue(uuid)
  to service_role;
grant execute on function public.team_roster(uuid) to authenticated;

-- Live chat: publish new messages through Supabase Realtime (RLS decides who receives them).
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.team_messages;
  end if;
end;
$$;
