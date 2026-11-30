-- Phase 3: hackathons. Company/admin organizers, admin approval, registration,
-- entries, server-enforced deadlines, judges, rubric scoring, tie-breaks,
-- result publishing, event medals and team XP.
--
-- Rules (docs/SPEC.md Phase 3 and §6.5, decisions 2026-11-30):
--   * Company (client) accounts and admins organise. A company's event waits for
--     admin approval before anyone else can see it.
--   * Every time window is checked with now() inside the database:
--     registration [opens, closes), entries until the submission deadline, scoring
--     only after the deadline and before results are published.
--   * Judges hold the judge role and are assigned by the organizer. A judge never
--     scores an entry by a team they are or were in, or their own entry, and a
--     registered participant cannot be a judge of that event.
--   * Scores are visible only to the judge who gave them and to the organizer,
--     and change only through save_judge_scores() before results are published.
--   * Ranking: average of each judge's weighted percentage; ties broken by the
--     average on the first (most important) criterion, then earlier submission.
--   * Publishing locks scores, stores the ranking, gives Gold/Silver/Bronze event
--     medals to every member of the top three entries (members at the deadline),
--     and 300 team XP to each scored team entry with accepted contributions from
--     at least 2 members. Each award once.
--   * The public sees the ranking and final scores; participants see the written
--     feedback on their own entry without judge names.

insert into public.game_settings (key, value, description) values
  ('hackathon.medal_places', '3', 'Places that receive event medals (Gold, Silver, Bronze)')
on conflict (key) do nothing;

create type public.hackathon_status as enum ('draft', 'pending_review', 'published', 'results_published', 'cancelled');

create table public.hackathons (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  title text not null check (char_length(btrim(title)) between 3 and 120),
  summary text not null default '' check (char_length(summary) <= 300),
  organizer_name text not null check (char_length(btrim(organizer_name)) between 2 and 80),
  brief_md text not null default '' check (char_length(brief_md) <= 30000),
  prizes_md text not null default '' check (char_length(prizes_md) <= 5000),
  registration_opens_at timestamptz not null,
  registration_closes_at timestamptz not null,
  submission_deadline timestamptz not null,
  allow_solo boolean not null default true,
  min_team_size smallint not null default 1 check (min_team_size between 1 and 10),
  max_team_size smallint not null default 6 check (max_team_size between 1 and 10),
  status public.hackathon_status not null default 'draft',
  is_sample boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  published_at timestamptz,
  results_published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (registration_opens_at < registration_closes_at),
  check (registration_closes_at <= submission_deadline),
  check (min_team_size <= max_team_size)
);
create index hackathons_status_idx on public.hackathons (status, submission_deadline);

create table public.hackathon_criteria (
  id uuid primary key default gen_random_uuid(),
  hackathon_id uuid not null references public.hackathons (id) on delete cascade,
  position integer not null,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  description text not null default '' check (char_length(description) <= 1000),
  weight smallint not null default 1 check (weight between 1 and 10),
  unique (hackathon_id, position)
);

create table public.hackathon_announcements (
  id uuid primary key default gen_random_uuid(),
  hackathon_id uuid not null references public.hackathons (id) on delete cascade,
  author_id uuid references auth.users (id) on delete set null,
  title text not null check (char_length(btrim(title)) between 1 and 140),
  body_md text not null default '' check (char_length(body_md) <= 5000),
  created_at timestamptz not null default now()
);
create index hackathon_announcements_idx on public.hackathon_announcements (hackathon_id, created_at desc);

create table public.hackathon_judges (
  hackathon_id uuid not null references public.hackathons (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  assigned_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (hackathon_id, user_id)
);

create table public.hackathon_registrations (
  id uuid primary key default gen_random_uuid(),
  hackathon_id uuid not null references public.hackathons (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,   -- who registered
  team_id uuid references public.teams (id) on delete cascade,          -- null = solo
  created_at timestamptz not null default now()
);
create unique index hackathon_registrations_team on public.hackathon_registrations (hackathon_id, team_id) where team_id is not null;
create unique index hackathon_registrations_solo on public.hackathon_registrations (hackathon_id, user_id) where team_id is null;

create table public.hackathon_entries (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null unique references public.hackathon_registrations (id) on delete cascade,
  hackathon_id uuid not null references public.hackathons (id) on delete cascade,
  repo_url text not null check (private.is_github_repo_url(repo_url)),
  demo_url text check (demo_url is null or (demo_url ~ '^https://[^\s<>"]+$' and char_length(demo_url) <= 300)),
  description text not null default '' check (char_length(description) <= 4000),
  submitted_by uuid references auth.users (id) on delete set null,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.judge_scores (
  entry_id uuid not null references public.hackathon_entries (id) on delete cascade,
  judge_id uuid not null references auth.users (id) on delete cascade,
  criterion_id uuid not null references public.hackathon_criteria (id) on delete cascade,
  score smallint not null check (score between 0 and 4),
  updated_at timestamptz not null default now(),
  primary key (entry_id, judge_id, criterion_id)
);

create table public.judge_feedback (
  entry_id uuid not null references public.hackathon_entries (id) on delete cascade,
  judge_id uuid not null references auth.users (id) on delete cascade,
  comments text not null default '' check (char_length(comments) <= 4000),
  updated_at timestamptz not null default now(),
  primary key (entry_id, judge_id)
);

create table public.hackathon_results (
  hackathon_id uuid not null references public.hackathons (id) on delete cascade,
  entry_id uuid not null unique references public.hackathon_entries (id) on delete cascade,
  rank integer not null check (rank >= 1),
  final_score numeric(5, 2) not null,
  top_criterion_score numeric(4, 2) not null,
  judge_count integer not null,
  medal public.medal,
  primary key (hackathon_id, rank)
);

create table public.event_medals (
  hackathon_id uuid not null references public.hackathons (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  entry_id uuid references public.hackathon_entries (id) on delete set null,
  medal public.medal not null,
  awarded_at timestamptz not null default now(),
  primary key (hackathon_id, user_id)
);

-- Contributions can now be logged for a hackathon entry as well as a project.
alter table public.contributions alter column project_id drop not null;
alter table public.contributions add column hackathon_id uuid references public.hackathons (id) on delete cascade;
alter table public.contributions add constraint contributions_one_target
  check ((project_id is null) <> (hackathon_id is null));
create index contributions_team_hackathon_idx on public.contributions (team_id, hackathon_id, status)
  where hackathon_id is not null;

-- Results and medals are history once published.
create trigger hackathon_results_append_only before update on public.hackathon_results
  for each row execute function private.reject_modification();
create trigger event_medals_append_only before update on public.event_medals
  for each row execute function private.reject_modification();

do $$
declare t text;
begin
  foreach t in array array['hackathons', 'hackathon_entries'] loop
    execute format(
      'create trigger %1$s_set_updated_at before update on public.%1$s for each row execute function private.set_updated_at()', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function private.can_organize(p_hackathon uuid, p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.hackathons where id = p_hackathon and created_by = p_user)
      or exists (select 1 from public.user_roles where user_id = p_user and role = 'admin');
$$;

create or replace function private.is_hackathon_judge(p_hackathon uuid, p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.hackathon_judges where hackathon_id = p_hackathon and user_id = p_user);
$$;

-- Is the user part of this registration (solo registrant, or a member of its team)?
create or replace function private.in_registration(p_registration uuid, p_user uuid, p_include_former boolean)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.hackathon_registrations r
     where r.id = p_registration
       and (r.user_id = p_user
            or (r.team_id is not null and exists (
                  select 1 from public.team_members m
                   where m.team_id = r.team_id and m.user_id = p_user
                     and (p_include_former or m.left_at is null)))));
$$;

-- Is the user taking part in this hackathon in any registration?
create or replace function private.participates(p_hackathon uuid, p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.hackathon_registrations r
     where r.hackathon_id = p_hackathon and private.in_registration(r.id, p_user, true));
$$;

create or replace function private.hackathon_visible(p_hackathon uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.hackathons where id = p_hackathon
                  and status in ('published', 'results_published'));
$$;

-- ---------------------------------------------------------------------------
-- Organizer operations
-- ---------------------------------------------------------------------------
-- p jsonb: slug, title, summary, organizer_name, brief_md, prizes_md,
--   registration_opens_at, registration_closes_at, submission_deadline,
--   allow_solo, min_team_size, max_team_size
create or replace function public.create_hackathon(p_user uuid, p jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin boolean := exists (select 1 from public.user_roles where user_id = p_user and role = 'admin');
  v_id uuid;
begin
  if not v_admin and not exists (
    select 1 from public.profiles where id = p_user and account_type = 'client' and onboarded_at is not null
  ) then
    raise exception 'not_an_organizer' using errcode = '42501';
  end if;
  insert into public.hackathons (
    slug, title, summary, organizer_name, brief_md, prizes_md, registration_opens_at,
    registration_closes_at, submission_deadline, allow_solo, min_team_size, max_team_size, status, created_by)
  values (
    p ->> 'slug', btrim(p ->> 'title'), coalesce(btrim(p ->> 'summary'), ''), btrim(p ->> 'organizer_name'),
    coalesce(p ->> 'brief_md', ''), coalesce(p ->> 'prizes_md', ''),
    (p ->> 'registration_opens_at')::timestamptz, (p ->> 'registration_closes_at')::timestamptz,
    (p ->> 'submission_deadline')::timestamptz, coalesce((p ->> 'allow_solo')::boolean, true),
    coalesce((p ->> 'min_team_size')::smallint, 1), coalesce((p ->> 'max_team_size')::smallint, 6),
    case when v_admin then 'draft' else 'pending_review' end::public.hackathon_status, p_user)
  returning id into v_id;
  return v_id;
end;
$$;

-- Organizers edit text and dates until results are published (dates must stay in order).
create or replace function public.update_hackathon(p_user uuid, p_hackathon uuid, p jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.can_organize(p_hackathon, p_user) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  update public.hackathons set
    title = coalesce(btrim(p ->> 'title'), title),
    summary = coalesce(btrim(p ->> 'summary'), summary),
    organizer_name = coalesce(btrim(p ->> 'organizer_name'), organizer_name),
    brief_md = coalesce(p ->> 'brief_md', brief_md),
    prizes_md = coalesce(p ->> 'prizes_md', prizes_md),
    registration_opens_at = coalesce((p ->> 'registration_opens_at')::timestamptz, registration_opens_at),
    registration_closes_at = coalesce((p ->> 'registration_closes_at')::timestamptz, registration_closes_at),
    submission_deadline = coalesce((p ->> 'submission_deadline')::timestamptz, submission_deadline),
    allow_solo = coalesce((p ->> 'allow_solo')::boolean, allow_solo),
    min_team_size = coalesce((p ->> 'min_team_size')::smallint, min_team_size),
    max_team_size = coalesce((p ->> 'max_team_size')::smallint, max_team_size)
  where id = p_hackathon and status not in ('results_published', 'cancelled');
  if not found then
    raise exception 'hackathon_locked' using errcode = 'P0001';
  end if;
end;
$$;

-- Replace the rubric. Only before any score exists.
create or replace function public.set_hackathon_criteria(p_user uuid, p_hackathon uuid, p_criteria jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  c jsonb;
  i integer := 0;
begin
  if not private.can_organize(p_hackathon, p_user) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if exists (select 1 from public.judge_scores s join public.hackathon_entries e on e.id = s.entry_id
              where e.hackathon_id = p_hackathon) then
    raise exception 'scoring_started' using errcode = 'P0001';
  end if;
  if jsonb_typeof(p_criteria) <> 'array' or jsonb_array_length(p_criteria) not between 1 and 10 then
    raise exception 'invalid_criteria' using errcode = 'invalid_parameter_value';
  end if;
  delete from public.hackathon_criteria where hackathon_id = p_hackathon;
  for c in select * from jsonb_array_elements(p_criteria) loop
    i := i + 1;
    insert into public.hackathon_criteria (hackathon_id, position, title, description, weight)
    values (p_hackathon, i, btrim(c ->> 'title'), coalesce(c ->> 'description', ''),
            coalesce((c ->> 'weight')::smallint, 1));
  end loop;
end;
$$;

-- Company events go to an admin; admins publish (or unpublish) after checking.
create or replace function public.set_hackathon_status(p_user uuid, p_hackathon uuid, p_status public.hackathon_status)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  h public.hackathons;
  v_admin boolean := exists (select 1 from public.user_roles where user_id = p_user and role = 'admin');
begin
  select * into h from public.hackathons where id = p_hackathon for update;
  if h.id is null then
    raise exception 'hackathon_not_found' using errcode = 'P0002';
  end if;
  if h.status = 'results_published' or p_status = 'results_published' then
    raise exception 'use_publish_results' using errcode = 'P0001';
  end if;
  if p_status = 'published' then
    if not v_admin then
      raise exception 'admin_approval_needed' using errcode = '42501';
    end if;
    if not exists (select 1 from public.hackathon_criteria where hackathon_id = p_hackathon) then
      raise exception 'needs_criteria' using errcode = 'P0001';
    end if;
  elsif not (v_admin or (h.created_by = p_user and p_status in ('draft', 'pending_review', 'cancelled'))) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  update public.hackathons
     set status = p_status,
         published_at = case when p_status = 'published' then coalesce(published_at, now()) else published_at end
   where id = p_hackathon;
end;
$$;

create or replace function public.post_announcement(p_user uuid, p_hackathon uuid, p_title text, p_body text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not private.can_organize(p_hackathon, p_user) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  insert into public.hackathon_announcements (hackathon_id, author_id, title, body_md)
  values (p_hackathon, p_user, btrim(p_title), coalesce(p_body, ''))
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.assign_judge(p_user uuid, p_hackathon uuid, p_username text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_judge uuid;
begin
  if not private.can_organize(p_hackathon, p_user) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  select p.id into v_judge from public.profiles p where p.username = lower(btrim(p_username));
  if v_judge is null then
    raise exception 'user_not_found' using errcode = 'P0002';
  end if;
  if not exists (select 1 from public.user_roles where user_id = v_judge and role = 'judge') then
    raise exception 'not_a_judge' using errcode = 'P0001';
  end if;
  if private.participates(p_hackathon, v_judge) then
    raise exception 'judge_is_participant' using errcode = 'P0001';
  end if;
  insert into public.hackathon_judges (hackathon_id, user_id, assigned_by)
  values (p_hackathon, v_judge, p_user) on conflict do nothing;
  return v_judge;
end;
$$;

create or replace function public.remove_judge(p_user uuid, p_hackathon uuid, p_judge uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.can_organize(p_hackathon, p_user) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if exists (select 1 from public.hackathons where id = p_hackathon and status = 'results_published') then
    raise exception 'results_published' using errcode = 'P0001';
  end if;
  delete from public.judge_scores s using public.hackathon_entries e
   where s.entry_id = e.id and e.hackathon_id = p_hackathon and s.judge_id = p_judge;
  delete from public.judge_feedback f using public.hackathon_entries e
   where f.entry_id = e.id and e.hackathon_id = p_hackathon and f.judge_id = p_judge;
  delete from public.hackathon_judges where hackathon_id = p_hackathon and user_id = p_judge;
end;
$$;

-- ---------------------------------------------------------------------------
-- Participant operations
-- ---------------------------------------------------------------------------
create or replace function public.register_for_hackathon(p_user uuid, p_hackathon uuid, p_team uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  h public.hackathons;
  v_size integer;
  v_id uuid;
begin
  select * into h from public.hackathons where id = p_hackathon for update;
  if h.id is null or h.status <> 'published' then
    raise exception 'hackathon_not_found' using errcode = 'P0002';
  end if;
  if now() < h.registration_opens_at then
    raise exception 'registration_not_open' using errcode = 'P0001';
  end if;
  if now() >= h.registration_closes_at then
    raise exception 'registration_closed' using errcode = 'P0001';
  end if;
  -- The event's own organizer and its judges cannot take part.
  if h.created_by = p_user or private.is_hackathon_judge(p_hackathon, p_user) then
    raise exception 'organizer_or_judge' using errcode = 'P0001';
  end if;
  if p_team is null then
    if not h.allow_solo then
      raise exception 'teams_only' using errcode = 'P0001';
    end if;
    if private.participates(p_hackathon, p_user) then
      raise exception 'already_registered' using errcode = 'P0001';
    end if;
  else
    if not private.is_team_manager(p_team, p_user) then
      raise exception 'not_allowed' using errcode = '42501';
    end if;
    select count(*) into v_size from public.team_members where team_id = p_team and left_at is null;
    if v_size < h.min_team_size or v_size > h.max_team_size then
      raise exception 'team_size' using errcode = 'P0001',
        detail = format('%s-%s members', h.min_team_size, h.max_team_size);
    end if;
    if exists (
      select 1 from public.team_members m
       where m.team_id = p_team and m.left_at is null
         and (private.participates(p_hackathon, m.user_id) or private.is_hackathon_judge(p_hackathon, m.user_id))
    ) then
      raise exception 'member_already_registered' using errcode = 'P0001';
    end if;
  end if;
  insert into public.hackathon_registrations (hackathon_id, user_id, team_id)
  values (p_hackathon, p_user, p_team)
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.withdraw_registration(p_user uuid, p_registration uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.hackathon_registrations;
begin
  select * into r from public.hackathon_registrations where id = p_registration;
  if r.id is null or not (r.user_id = p_user or (r.team_id is not null and private.is_team_manager(r.team_id, p_user))) then
    raise exception 'registration_not_found' using errcode = 'P0002';
  end if;
  if now() >= (select submission_deadline from public.hackathons where id = r.hackathon_id) then
    raise exception 'deadline_passed' using errcode = 'P0001';
  end if;
  delete from public.hackathon_registrations where id = r.id;
end;
$$;

create or replace function public.submit_hackathon_entry(
  p_user uuid, p_registration uuid, p_repo_url text, p_demo_url text, p_description text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.hackathon_registrations;
  h public.hackathons;
  v_id uuid;
begin
  select * into r from public.hackathon_registrations where id = p_registration;
  if r.id is null or not (
    (r.team_id is null and r.user_id = p_user)
    or (r.team_id is not null and private.is_team_manager(r.team_id, p_user))
  ) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  select * into h from public.hackathons where id = r.hackathon_id;
  if h.status <> 'published' then
    raise exception 'hackathon_closed' using errcode = 'P0001';
  end if;
  if now() >= h.submission_deadline then
    raise exception 'deadline_passed' using errcode = 'P0001';
  end if;
  insert into public.hackathon_entries (registration_id, hackathon_id, repo_url, demo_url, description, submitted_by)
  values (r.id, r.hackathon_id, btrim(p_repo_url), nullif(btrim(coalesce(p_demo_url, '')), ''),
          coalesce(btrim(p_description), ''), p_user)
  on conflict (registration_id) do update
    set repo_url = excluded.repo_url, demo_url = excluded.demo_url, description = excluded.description,
        submitted_by = excluded.submitted_by, submitted_at = now()
  returning id into v_id;
  return v_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Judging
-- ---------------------------------------------------------------------------
create or replace function private.judge_conflict(p_judge uuid, p_entry uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.hackathon_entries e
     where e.id = p_entry and private.in_registration(e.registration_id, p_judge, true));
$$;

-- p_scores: {"<criterion_id>": 0-4, ...} for every criterion of the event.
create or replace function public.save_judge_scores(p_judge uuid, p_entry uuid, p_scores jsonb, p_comments text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  e public.hackathon_entries;
  h public.hackathons;
  c record;
  v_score numeric;
begin
  select * into e from public.hackathon_entries where id = p_entry;
  if e.id is null then
    raise exception 'entry_not_found' using errcode = 'P0002';
  end if;
  select * into h from public.hackathons where id = e.hackathon_id for share;
  if not private.is_hackathon_judge(h.id, p_judge) then
    raise exception 'not_a_judge_here' using errcode = '42501';
  end if;
  if private.judge_conflict(p_judge, p_entry) then
    raise exception 'judge_conflict' using errcode = '42501';
  end if;
  if h.status <> 'published' then
    raise exception 'scores_locked' using errcode = 'P0001';
  end if;
  if now() < h.submission_deadline then
    raise exception 'judging_not_open' using errcode = 'P0001';
  end if;
  if p_scores is null or jsonb_typeof(p_scores) <> 'object' then
    raise exception 'invalid_scores' using errcode = 'invalid_parameter_value';
  end if;
  for c in select id from public.hackathon_criteria where hackathon_id = h.id loop
    if jsonb_typeof(p_scores -> c.id::text) is distinct from 'number' then
      raise exception 'missing_score' using errcode = 'invalid_parameter_value';
    end if;
    v_score := (p_scores ->> c.id::text)::numeric;
    if v_score <> floor(v_score) or v_score < 0 or v_score > 4 then
      raise exception 'invalid_score' using errcode = 'invalid_parameter_value';
    end if;
    insert into public.judge_scores (entry_id, judge_id, criterion_id, score)
    values (p_entry, p_judge, c.id, v_score::smallint)
    on conflict (entry_id, judge_id, criterion_id) do update set score = excluded.score, updated_at = now();
  end loop;
  insert into public.judge_feedback (entry_id, judge_id, comments)
  values (p_entry, p_judge, left(coalesce(btrim(p_comments), ''), 4000))
  on conflict (entry_id, judge_id) do update set comments = excluded.comments, updated_at = now();
end;
$$;

-- The ranking, as it would be published now (organizers preview it; publish stores it).
create or replace function public.hackathon_standings(p_hackathon uuid)
returns table (entry_id uuid, rank bigint, final_score numeric, top_criterion_score numeric, judge_count bigint)
language sql
stable
security definer
set search_path = ''
as $$
  with crit as (
    select id, weight, position from public.hackathon_criteria where hackathon_id = p_hackathon
  ), total as (
    select sum(4 * weight) as max_points, count(*) as n from crit
  ), per_judge as (
    -- Only complete score sheets count.
    select s.entry_id, s.judge_id,
           100.0 * sum(s.score * c.weight) / (select max_points from total) as pct,
           max(case when c.position = 1 then s.score end) as top_score
      from public.judge_scores s
      join crit c on c.id = s.criterion_id
      join public.hackathon_entries e on e.id = s.entry_id and e.hackathon_id = p_hackathon
      join public.hackathon_judges j on j.hackathon_id = p_hackathon and j.user_id = s.judge_id
     group by s.entry_id, s.judge_id
    having count(*) = (select n from total)
  ), per_entry as (
    select pj.entry_id, round(avg(pj.pct), 2) as final_score, round(avg(pj.top_score), 2) as top_criterion_score,
           count(*) as judge_count
      from per_judge pj
     group by pj.entry_id
  )
  select pe.entry_id,
         row_number() over (order by pe.final_score desc, pe.top_criterion_score desc, e.submitted_at asc, e.id),
         pe.final_score, pe.top_criterion_score, pe.judge_count
    from per_entry pe
    join public.hackathon_entries e on e.id = pe.entry_id
   order by 2;
$$;

create or replace function public.publish_hackathon_results(p_user uuid, p_hackathon uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  h public.hackathons;
  s record;
  m record;
  v_medal public.medal;
  v_places integer := coalesce(private.setting_int('hackathon.medal_places'), 3);
  v_count integer := 0;
  v_contributors integer;
begin
  select * into h from public.hackathons where id = p_hackathon for update;
  if h.id is null then
    raise exception 'hackathon_not_found' using errcode = 'P0002';
  end if;
  if not private.can_organize(p_hackathon, p_user) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if h.status <> 'published' then
    raise exception 'not_publishable' using errcode = 'P0001';
  end if;
  if now() < h.submission_deadline then
    raise exception 'judging_not_open' using errcode = 'P0001';
  end if;

  for s in select * from public.hackathon_standings(p_hackathon) loop
    v_count := v_count + 1;
    v_medal := case s.rank when 1 then 'gold' when 2 then 'silver' when 3 then 'bronze' end::public.medal;
    if s.rank > v_places then v_medal := null; end if;
    insert into public.hackathon_results (hackathon_id, entry_id, rank, final_score, top_criterion_score, judge_count, medal)
    values (p_hackathon, s.entry_id, s.rank, s.final_score, s.top_criterion_score, s.judge_count, v_medal);

    -- Event medals for everyone in the entry (team members at the deadline).
    if v_medal is not null then
      for m in
        select r.user_id from public.hackathon_entries e
          join public.hackathon_registrations r on r.id = e.registration_id
         where e.id = s.entry_id and r.team_id is null
        union
        select tm.user_id from public.hackathon_entries e
          join public.hackathon_registrations r on r.id = e.registration_id
          join public.team_members tm on tm.team_id = r.team_id
         where e.id = s.entry_id and tm.joined_at <= h.submission_deadline
           and (tm.left_at is null or tm.left_at > h.submission_deadline)
      loop
        insert into public.event_medals (hackathon_id, user_id, entry_id, medal)
        values (p_hackathon, m.user_id, s.entry_id, v_medal) on conflict do nothing;
      end loop;
    end if;

    -- Team XP for a valid (scored) team entry with accepted contributions from 2+ members.
    select count(distinct c.user_id) into v_contributors
      from public.hackathon_entries e
      join public.hackathon_registrations r on r.id = e.registration_id
      join public.contributions c on c.team_id = r.team_id and c.hackathon_id = p_hackathon and c.status = 'accepted'
     where e.id = s.entry_id and r.team_id is not null;
    if v_contributors >= private.setting_int('team.min_contributors') then
      perform private.award_team_xp(
        (select r.team_id from public.hackathon_entries e join public.hackathon_registrations r on r.id = e.registration_id
          where e.id = s.entry_id),
        private.setting_int('xp.team_hackathon'), 'hackathon', p_hackathon,
        format('hackathon:%s:%s', p_hackathon,
          (select r.team_id from public.hackathon_entries e join public.hackathon_registrations r on r.id = e.registration_id
            where e.id = s.entry_id)));
    end if;
  end loop;

  update public.hackathons set status = 'results_published', results_published_at = now() where id = p_hackathon;
  return v_count;
end;
$$;

-- A participant's own written feedback, after results, without judge names.
create or replace function public.my_entry_feedback(p_entry uuid)
returns table (comments text)
language sql
stable
security definer
set search_path = ''
as $$
  select f.comments
    from public.judge_feedback f
    join public.hackathon_entries e on e.id = f.entry_id
    join public.hackathons h on h.id = e.hackathon_id
   where f.entry_id = p_entry and h.status = 'results_published' and f.comments <> ''
     and private.in_registration(e.registration_id, (select auth.uid()), false)
   order by f.updated_at;
$$;

-- Who an entry belongs to, for display: the team's name or the solo entrant's name.
create or replace function private.entrant_name(p_registration uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(t.name, coalesce(p.display_name, p.username))
    from public.hackathon_registrations r
    left join public.teams t on t.id = r.team_id
    left join public.profiles p on p.id = r.user_id
   where r.id = p_registration;
$$;

-- Published results with entrant names (team names are otherwise private to members).
create or replace function public.hackathon_public_results(p_hackathon uuid)
returns table (rank integer, final_score numeric, medal public.medal, entrant text, is_team boolean,
               repo_url text, demo_url text)
language sql
stable
security definer
set search_path = ''
as $$
  select r.rank, r.final_score, r.medal, private.entrant_name(e.registration_id), g.team_id is not null,
         e.repo_url, e.demo_url
    from public.hackathon_results r
    join public.hackathons h on h.id = r.hackathon_id and h.status = 'results_published'
    join public.hackathon_entries e on e.id = r.entry_id
    join public.hackathon_registrations g on g.id = e.registration_id
   where r.hackathon_id = p_hackathon
   order by r.rank;
$$;

-- A judge's entries for an event (conflicts never listed) and whether they scored each one.
create or replace function public.judge_queue(p_judge uuid, p_hackathon uuid)
returns table (entry_id uuid, entrant text, repo_url text, demo_url text, description text,
               submitted_at timestamptz, scored boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select e.id, private.entrant_name(e.registration_id), e.repo_url, e.demo_url, e.description, e.submitted_at,
         exists (select 1 from public.judge_feedback f where f.entry_id = e.id and f.judge_id = p_judge)
    from public.hackathon_entries e
    join public.hackathons h on h.id = e.hackathon_id
   where e.hackathon_id = p_hackathon
     and private.is_hackathon_judge(p_hackathon, p_judge)
     and now() >= h.submission_deadline
     and not private.judge_conflict(p_judge, e.id)
   order by e.submitted_at;
$$;

-- Everything an organizer needs about entries: names, links and scoring progress.
create or replace function public.organizer_entries(p_user uuid, p_hackathon uuid)
returns table (entry_id uuid, entrant text, is_team boolean, repo_url text, demo_url text,
               submitted_at timestamptz, judges_done bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select e.id, private.entrant_name(e.registration_id), r.team_id is not null, e.repo_url, e.demo_url,
         e.submitted_at, (select count(*) from public.judge_feedback f where f.entry_id = e.id)
    from public.hackathon_entries e
    join public.hackathon_registrations r on r.id = e.registration_id
   where e.hackathon_id = p_hackathon and private.can_organize(p_hackathon, p_user)
   order by e.submitted_at;
$$;

-- ---------------------------------------------------------------------------
-- RLS and grants
-- ---------------------------------------------------------------------------
alter table public.hackathons enable row level security;
alter table public.hackathon_criteria enable row level security;
alter table public.hackathon_announcements enable row level security;
alter table public.hackathon_judges enable row level security;
alter table public.hackathon_registrations enable row level security;
alter table public.hackathon_entries enable row level security;
alter table public.judge_scores enable row level security;
alter table public.judge_feedback enable row level security;
alter table public.hackathon_results enable row level security;
alter table public.event_medals enable row level security;

revoke all on
  public.hackathons, public.hackathon_criteria, public.hackathon_announcements, public.hackathon_judges,
  public.hackathon_registrations, public.hackathon_entries, public.judge_scores, public.judge_feedback,
  public.hackathon_results, public.event_medals
  from anon, authenticated;
grant all on
  public.hackathons, public.hackathon_criteria, public.hackathon_announcements, public.hackathon_judges,
  public.hackathon_registrations, public.hackathon_entries, public.judge_scores, public.judge_feedback,
  public.hackathon_results, public.event_medals
  to service_role;

-- Published events, their rubric, announcements and (after publishing) results are public.
grant select on public.hackathons, public.hackathon_criteria, public.hackathon_announcements,
  public.hackathon_results to anon, authenticated;
create policy "hackathons: published are public" on public.hackathons for select to anon, authenticated
  using (status in ('published', 'results_published'));
create policy "hackathons: organizers read their own" on public.hackathons for select to authenticated
  using (created_by = (select auth.uid()));
create policy "hackathon_criteria: of visible events" on public.hackathon_criteria for select to anon, authenticated
  using ((select private.hackathon_visible(hackathon_id)) or private.can_organize(hackathon_id, (select auth.uid())));
create policy "hackathon_announcements: of visible events" on public.hackathon_announcements for select to anon, authenticated
  using ((select private.hackathon_visible(hackathon_id)) or private.can_organize(hackathon_id, (select auth.uid())));
create policy "hackathon_results: public once published" on public.hackathon_results for select to anon, authenticated
  using (exists (select 1 from public.hackathons h where h.id = hackathon_id and h.status = 'results_published'));

-- Registrations and entries: the participants, the organizer and the event's judges.
grant select on public.hackathon_registrations, public.hackathon_entries, public.hackathon_judges,
  public.judge_scores, public.judge_feedback, public.event_medals to authenticated;
create policy "hackathon_registrations: participants, organizer, judges" on public.hackathon_registrations
  for select to authenticated
  using (private.in_registration(id, (select auth.uid()), false)
         or private.can_organize(hackathon_id, (select auth.uid()))
         or private.is_hackathon_judge(hackathon_id, (select auth.uid())));
create policy "hackathon_entries: team, organizer, judges after deadline" on public.hackathon_entries
  for select to authenticated
  using (private.in_registration(registration_id, (select auth.uid()), false)
         or private.can_organize(hackathon_id, (select auth.uid()))
         or (private.is_hackathon_judge(hackathon_id, (select auth.uid()))
             and exists (select 1 from public.hackathons h where h.id = hackathon_id and now() >= h.submission_deadline)));
create policy "hackathon_entries: public after results" on public.hackathon_entries for select to anon, authenticated
  using (exists (select 1 from public.hackathons h where h.id = hackathon_id and h.status = 'results_published'));
grant select on public.hackathon_entries to anon;
create policy "hackathon_judges: judge, organizer" on public.hackathon_judges for select to authenticated
  using (user_id = (select auth.uid()) or private.can_organize(hackathon_id, (select auth.uid())));

-- Scores: only the judge who gave them and the organizer. Nobody else, ever.
create policy "judge_scores: own judge or organizer" on public.judge_scores for select to authenticated
  using (judge_id = (select auth.uid())
         or exists (select 1 from public.hackathon_entries e where e.id = entry_id
                     and private.can_organize(e.hackathon_id, (select auth.uid()))));
create policy "judge_feedback: own judge or organizer" on public.judge_feedback for select to authenticated
  using (judge_id = (select auth.uid())
         or exists (select 1 from public.hackathon_entries e where e.id = entry_id
                     and private.can_organize(e.hackathon_id, (select auth.uid()))));

create policy "event_medals: owner reads" on public.event_medals for select to authenticated
  using (user_id = (select auth.uid()));

-- Contributions for a hackathon: members log their own (column grant extended).
grant insert (hackathon_id) on public.contributions to authenticated;

-- Functions -----------------------------------------------------------------
revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.lesson_is_public(uuid), private.course_is_public(uuid),
  private.hackathon_visible(uuid), private.can_organize(uuid, uuid) to anon, authenticated;
grant execute on function private.is_team_member(uuid), private.is_team_manager(uuid, uuid),
  private.team_role_of(uuid, uuid), private.can_organize(uuid, uuid), private.is_hackathon_judge(uuid, uuid),
  private.in_registration(uuid, uuid, boolean) to authenticated;
grant execute on function private.is_github_repo_url(text) to authenticated, service_role;

revoke execute on function
  public.create_hackathon(uuid, jsonb), public.update_hackathon(uuid, uuid, jsonb),
  public.set_hackathon_criteria(uuid, uuid, jsonb), public.set_hackathon_status(uuid, uuid, public.hackathon_status),
  public.post_announcement(uuid, uuid, text, text), public.assign_judge(uuid, uuid, text),
  public.remove_judge(uuid, uuid, uuid), public.register_for_hackathon(uuid, uuid, uuid),
  public.withdraw_registration(uuid, uuid),
  public.submit_hackathon_entry(uuid, uuid, text, text, text), public.save_judge_scores(uuid, uuid, jsonb, text),
  public.hackathon_standings(uuid), public.publish_hackathon_results(uuid, uuid), public.my_entry_feedback(uuid),
  public.hackathon_public_results(uuid), public.judge_queue(uuid, uuid), public.organizer_entries(uuid, uuid)
  from public, anon, authenticated;
grant execute on function
  public.create_hackathon(uuid, jsonb), public.update_hackathon(uuid, uuid, jsonb),
  public.set_hackathon_criteria(uuid, uuid, jsonb), public.set_hackathon_status(uuid, uuid, public.hackathon_status),
  public.post_announcement(uuid, uuid, text, text), public.assign_judge(uuid, uuid, text),
  public.remove_judge(uuid, uuid, uuid), public.register_for_hackathon(uuid, uuid, uuid),
  public.withdraw_registration(uuid, uuid),
  public.submit_hackathon_entry(uuid, uuid, text, text, text), public.save_judge_scores(uuid, uuid, jsonb, text),
  public.hackathon_standings(uuid), public.publish_hackathon_results(uuid, uuid), public.my_entry_feedback(uuid),
  public.hackathon_public_results(uuid), public.judge_queue(uuid, uuid), public.organizer_entries(uuid, uuid)
  to service_role;
grant execute on function public.hackathon_public_results(uuid) to anon, authenticated;
grant execute on function public.my_entry_feedback(uuid) to authenticated;
