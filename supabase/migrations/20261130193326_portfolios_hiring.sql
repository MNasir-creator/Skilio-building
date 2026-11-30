-- Phase 4: opt-in portfolios, client accounts, talent search, hire requests,
-- reviews, notifications, report and block, admin moderation.
--
-- Rules (docs/SPEC.md Phase 4, decisions 2026-11-30):
--   * A portfolio is private until its owner switches it on. Only adult learners
--     can switch it on. A portfolio is "listed" (searchable and reachable at
--     /u/<username>) only while it is on, its owner is an adult learner, it is not
--     hidden by an admin and its owner is not suspended from hiring. Blocked
--     people never see each other.
--   * Profiles stay owner-only (RLS). Everything others see comes from
--     public_portfolio() and search_talent(), which apply the rules above and
--     the per-item visibility (public, or signed-in clients only).
--   * Contact details live in portfolio_contacts (owner-only). They reach a client
--     only through hire_request_contact(), and only for an accepted (or finished)
--     request the client sent, while neither side has blocked the other.
--   * Reviews: one per accepted request, after the job is marked finished, 1-5
--     stars. The learner may reply once. Admins can hide a review.
--   * Files: a private storage bucket with no policies for users. The server
--     checks who may see a file and hands out a short-lived signed link.
--   * Every write that involves another person (requests, reviews, reports,
--     blocks, moderation, notifications) is a service_role function.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.job_status as enum
  ('unemployed_looking', 'employed_open', 'employed_not_looking', 'student', 'freelancer');
create type public.field_visibility as enum ('public', 'clients');
create type public.hire_request_status as enum ('pending', 'accepted', 'declined', 'withdrawn', 'completed');
create type public.report_target as enum ('profile', 'review', 'request');
create type public.report_reason as enum ('spam', 'harassment', 'fake', 'inappropriate', 'scam', 'other');
create type public.report_status as enum ('open', 'actioned', 'dismissed');

insert into public.game_settings (key, value, description) values
  ('portfolio.max_items', '30', 'Most portfolio items a learner can add'),
  ('portfolio.max_files', '20', 'Most files a learner can upload'),
  ('portfolio.max_qualifications', '20', 'Most qualifications a learner can add')
on conflict (key) do nothing;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.portfolios (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  is_public boolean not null default false,
  headline text not null default '' check (char_length(headline) <= 120),
  about text not null default '' check (char_length(about) <= 3000),
  city text not null default '' check (char_length(city) <= 60),
  country text not null default '' check (char_length(country) <= 60),
  location_visibility public.field_visibility not null default 'clients',
  job_status public.job_status,
  job_status_visibility public.field_visibility not null default 'clients',
  qualifications_visibility public.field_visibility not null default 'clients',
  hidden_by_admin boolean not null default false,
  hidden_reason text check (char_length(hidden_reason) <= 500),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.portfolio_contacts (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  email text not null check (email ~ '^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$' and char_length(email) <= 254),
  phone text check (phone is null or (phone ~ '^\+?[0-9 ()-]{6,24}$')),
  updated_at timestamptz not null default now()
);

create table public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  url text check (url is null or (url ~ '^https://[^\s<>"]+$' and char_length(url) <= 300)),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index portfolio_items_user_idx on public.portfolio_items (user_id, position);

create table public.qualifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  institution text not null default '' check (char_length(institution) <= 120),
  year smallint check (year is null or year between 1950 and 2100),
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index qualifications_user_idx on public.qualifications (user_id, position);

create table public.portfolio_files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  item_id uuid references public.portfolio_items (id) on delete cascade,
  qualification_id uuid references public.qualifications (id) on delete cascade,
  storage_path text not null unique check (storage_path like user_id::text || '/%' and char_length(storage_path) <= 200),
  file_name text not null check (char_length(file_name) between 1 and 120),
  mime_type text not null check (mime_type in ('application/pdf', 'image/png', 'image/jpeg', 'image/webp')),
  size_bytes integer not null check (size_bytes between 1 and 10485760),
  created_at timestamptz not null default now(),
  check (item_id is null or qualification_id is null)
);
create index portfolio_files_user_idx on public.portfolio_files (user_id);

create table public.client_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  company_name text not null default '' check (char_length(company_name) <= 100),
  website text check (website is null or (website ~ '^https://[^\s<>"]+$' and char_length(website) <= 200)),
  updated_at timestamptz not null default now()
);

create table public.hiring_restrictions (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  suspended boolean not null default true,
  reason text not null default '' check (char_length(reason) <= 500),
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

create table public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index blocks_blocked_idx on public.blocks (blocked_id);

create table public.hire_requests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles (id) on delete cascade,
  learner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 3 and 120),
  message text not null check (char_length(btrim(message)) between 10 and 3000),
  status public.hire_request_status not null default 'pending',
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  completed_at timestamptz,
  check (client_id <> learner_id)
);
create unique index hire_requests_one_pending on public.hire_requests (client_id, learner_id) where status = 'pending';
create index hire_requests_learner_idx on public.hire_requests (learner_id, created_at desc);
create index hire_requests_client_idx on public.hire_requests (client_id, created_at desc);

create table public.talent_reviews (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique references public.hire_requests (id) on delete cascade,
  client_id uuid not null references public.profiles (id) on delete cascade,
  learner_id uuid not null references public.profiles (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text not null default '' check (char_length(comment) <= 2000),
  reply text check (char_length(reply) <= 2000),
  replied_at timestamptz,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index talent_reviews_learner_idx on public.talent_reviews (learner_id, created_at desc);

create table public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (char_length(kind) between 1 and 40),
  title text not null check (char_length(title) between 1 and 200),
  body text not null default '' check (char_length(body) <= 500),
  link text check (link is null or (link ~ '^/[^\s<>"]*$' and char_length(link) <= 200)),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);
create index notifications_unread_idx on public.notifications (user_id) where read_at is null;

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles (id) on delete set null,
  target_kind public.report_target not null,
  target_id uuid not null,
  target_user_id uuid references public.profiles (id) on delete cascade,
  reason public.report_reason not null,
  details text not null default '' check (char_length(details) <= 1000),
  status public.report_status not null default 'open',
  resolution text check (char_length(resolution) <= 500),
  resolved_by uuid references auth.users (id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index reports_one_open on public.reports (reporter_id, target_kind, target_id) where status = 'open';
create index reports_status_idx on public.reports (status, created_at);

do $$
declare t text;
begin
  foreach t in array array['portfolios', 'portfolio_contacts', 'portfolio_items', 'client_profiles', 'hiring_restrictions'] loop
    execute format(
      'create trigger %1$s_set_updated_at before update on public.%1$s for each row execute function private.set_updated_at()', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Rules enforced on every write
-- ---------------------------------------------------------------------------
-- Only adult learners can switch a portfolio on; the admin flag and publish
-- time are set by the server only (column grants keep them out of the browser).
create or replace function private.portfolio_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.is_public and (
    not private.is_adult(new.user_id)
    or not exists (select 1 from public.profiles where id = new.user_id and account_type = 'learner' and onboarded_at is not null)
  ) then
    raise exception 'portfolio_adults_only' using errcode = 'check_violation';
  end if;
  if new.is_public and (tg_op = 'INSERT' or not old.is_public) then
    new.published_at := now();
  end if;
  return new;
end;
$$;
create trigger portfolios_guard before insert or update on public.portfolios
  for each row execute function private.portfolio_guard();

create or replace function private.portfolio_limits()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  if tg_table_name = 'portfolio_items' then
    select count(*) into v_count from public.portfolio_items where user_id = new.user_id;
    if v_count >= private.setting_int('portfolio.max_items') then
      raise exception 'too_many_items' using errcode = 'check_violation';
    end if;
  elsif tg_table_name = 'qualifications' then
    select count(*) into v_count from public.qualifications where user_id = new.user_id;
    if v_count >= private.setting_int('portfolio.max_qualifications') then
      raise exception 'too_many_qualifications' using errcode = 'check_violation';
    end if;
  elsif tg_table_name = 'portfolio_files' then
    select count(*) into v_count from public.portfolio_files where user_id = new.user_id;
    if v_count >= private.setting_int('portfolio.max_files') then
      raise exception 'too_many_files' using errcode = 'check_violation';
    end if;
    -- A file belongs to its owner's own item or qualification.
    if new.item_id is not null and not exists (
      select 1 from public.portfolio_items where id = new.item_id and user_id = new.user_id) then
      raise exception 'not_allowed' using errcode = '42501';
    end if;
    if new.qualification_id is not null and not exists (
      select 1 from public.qualifications where id = new.qualification_id and user_id = new.user_id) then
      raise exception 'not_allowed' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;
create trigger portfolio_items_limit before insert on public.portfolio_items
  for each row execute function private.portfolio_limits();
create trigger qualifications_limit before insert on public.qualifications
  for each row execute function private.portfolio_limits();
create trigger portfolio_files_limit before insert on public.portfolio_files
  for each row execute function private.portfolio_limits();

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function private.is_admin(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.user_roles where user_id = p_user and role = 'admin');
$$;

create or replace function private.hiring_suspended(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.hiring_restrictions where user_id = p_user and suspended);
$$;

create or replace function private.is_blocked_between(p_a uuid, p_b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_a is not null and p_b is not null and exists (
    select 1 from public.blocks
     where (blocker_id = p_a and blocked_id = p_b) or (blocker_id = p_b and blocked_id = p_a));
$$;

-- An adult client account in good standing.
create or replace function private.is_active_client(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_user is not null
     and exists (select 1 from public.profiles where id = p_user and account_type = 'client' and onboarded_at is not null)
     and private.is_adult(p_user)
     and not private.hiring_suspended(p_user);
$$;

-- Listed = searchable and reachable by link (before blocks are considered).
create or replace function private.portfolio_listed(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.portfolios po
      join public.profiles pr on pr.id = po.user_id
     where po.user_id = p_user and po.is_public and not po.hidden_by_admin
       and pr.account_type = 'learner' and pr.onboarded_at is not null)
     and private.is_adult(p_user)
     and not private.hiring_suspended(p_user);
$$;

-- What the viewer may see: their own portfolio, or a listed one with no block between them.
create or replace function private.portfolio_visible_to(p_owner uuid, p_viewer uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  -- Never null: a signed-out viewer (null) gets a plain true or false.
  select coalesce(p_owner = p_viewer, false)
      or coalesce(private.portfolio_listed(p_owner) and not private.is_blocked_between(p_owner, p_viewer), false);
$$;

create or replace function private.field_shown(p_visibility public.field_visibility, p_owner uuid, p_viewer uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(p_visibility = 'public' or coalesce(p_owner = p_viewer, false)
      or private.is_active_client(p_viewer) or private.is_admin(p_viewer), false);
$$;

create or replace function private.notify(p_user uuid, p_kind text, p_title text, p_body text, p_link text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.notifications (user_id, kind, title, body, link)
  values (p_user, p_kind, left(p_title, 200), left(coalesce(p_body, ''), 500), p_link);
$$;

create or replace function private.display_name(p_user uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(nullif(c.company_name, ''), p.display_name, p.username)
    from public.profiles p
    left join public.client_profiles c on c.user_id = p.id
   where p.id = p_user;
$$;

-- ---------------------------------------------------------------------------
-- Reading portfolios (anyone; rules applied inside)
-- ---------------------------------------------------------------------------
create or replace function public.public_portfolio(p_username text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_viewer uuid := (select auth.uid());
  v_user uuid;
  po public.portfolios;
  pr public.profiles;
  v_quals boolean;
begin
  select id into v_user from public.profiles where username = lower(btrim(p_username));
  if v_user is null or not private.portfolio_visible_to(v_user, v_viewer) then
    return null;
  end if;
  select * into po from public.portfolios where user_id = v_user;
  select * into pr from public.profiles where id = v_user;
  v_quals := private.field_shown(po.qualifications_visibility, v_user, v_viewer);
  return jsonb_build_object(
    'user_id', v_user,
    'username', pr.username,
    'display_name', coalesce(pr.display_name, pr.username),
    'headline', po.headline,
    'about', po.about,
    'is_public', po.is_public,
    'hidden_by_admin', po.hidden_by_admin,
    'is_owner', v_user = v_viewer,
    'viewer_is_client', private.is_active_client(v_viewer),
    'location', case when private.field_shown(po.location_visibility, v_user, v_viewer)
                     then jsonb_build_object('city', po.city, 'country', po.country) end,
    'job_status', case when private.field_shown(po.job_status_visibility, v_user, v_viewer) then po.job_status end,
    'qualifications_hidden', not v_quals,
    'qualifications', case when v_quals then coalesce((
      select jsonb_agg(jsonb_build_object('id', q.id, 'title', q.title, 'institution', q.institution, 'year', q.year,
        'files', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'file_name', f.file_name, 'mime_type', f.mime_type))
                             from public.portfolio_files f where f.qualification_id = q.id), '[]'::jsonb))
        order by q.position, q.created_at)
        from public.qualifications q where q.user_id = v_user), '[]'::jsonb) else '[]'::jsonb end,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object('id', i.id, 'title', i.title, 'description', i.description, 'url', i.url,
        'files', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'file_name', f.file_name, 'mime_type', f.mime_type))
                             from public.portfolio_files f where f.item_id = i.id), '[]'::jsonb))
        order by i.position, i.created_at)
        from public.portfolio_items i where i.user_id = v_user), '[]'::jsonb),
    'skills', coalesce((
      select jsonb_agg(jsonb_build_object('name', s.name, 'level', st.level) order by st.level desc, s.position)
        from public.user_skill_stats st join public.skills s on s.id = st.skill_id
       where st.user_id = v_user and st.xp > 0), '[]'::jsonb),
    'verified_projects', coalesce((
      select jsonb_agg(jsonb_build_object('title', p.title, 'kind', p.kind, 'verified_at', c.verified_at) order by c.verified_at desc)
        from public.project_completions c join public.projects p on p.id = c.project_id
       where c.user_id = v_user), '[]'::jsonb),
    'event_medals', coalesce((
      select jsonb_agg(jsonb_build_object('hackathon', h.title, 'slug', h.slug, 'medal', m.medal) order by m.awarded_at desc)
        from public.event_medals m join public.hackathons h on h.id = m.hackathon_id
       where m.user_id = v_user), '[]'::jsonb),
    'rating', (select jsonb_build_object('average', round(avg(r.rating)::numeric, 1), 'count', count(*))
                 from public.talent_reviews r where r.learner_id = v_user and not r.hidden),
    'reviews', coalesce((
      select jsonb_agg(jsonb_build_object('id', r.id, 'rating', r.rating, 'comment', r.comment, 'reply', r.reply,
                                          'client', private.display_name(r.client_id), 'created_at', r.created_at)
                       order by r.created_at desc)
        from public.talent_reviews r where r.learner_id = v_user and not r.hidden), '[]'::jsonb)
  );
end;
$$;

-- Talent search for active clients and admins. Lists only listed portfolios
-- with no block between the searcher and the learner.
create or replace function public.search_talent(
  p_query text default null,
  p_skill text default null,
  p_min_level integer default null,
  p_job_status public.job_status default null,
  p_country text default null,
  p_verified_only boolean default false,
  p_min_rating numeric default null,
  p_limit integer default 20,
  p_offset integer default 0
)
returns table (username text, display_name text, headline text, city text, country text,
               job_status public.job_status, rating numeric, review_count bigint,
               verified_count bigint, top_skills jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_viewer uuid := (select auth.uid());
begin
  if not (private.is_active_client(v_viewer) or private.is_admin(v_viewer)) then
    raise exception 'clients_only' using errcode = '42501';
  end if;
  return query
  with base as (
    select pr.id, pr.username, coalesce(pr.display_name, pr.username) as display_name, po.headline,
           po.city, po.country, po.job_status,
           (select round(avg(r.rating)::numeric, 1) from public.talent_reviews r where r.learner_id = pr.id and not r.hidden) as rating,
           (select count(*) from public.talent_reviews r where r.learner_id = pr.id and not r.hidden) as review_count,
           (select count(*) from public.project_completions c where c.user_id = pr.id)
             + (select count(*) from public.event_medals m where m.user_id = pr.id) as verified_count
      from public.portfolios po
      join public.profiles pr on pr.id = po.user_id
     where private.portfolio_listed(po.user_id)
       and not private.is_blocked_between(po.user_id, v_viewer)
       and po.user_id <> v_viewer
  )
  select b.username, b.display_name, b.headline, b.city, b.country, b.job_status, b.rating, b.review_count,
         b.verified_count,
         coalesce((select jsonb_agg(jsonb_build_object('name', s.name, 'slug', s.slug, 'level', st.level)
                                    order by st.level desc, s.position)
                     from public.user_skill_stats st join public.skills s on s.id = st.skill_id
                    where st.user_id = b.id and st.xp > 0), '[]'::jsonb)
    from base b
   where (p_query is null or btrim(p_query) = ''
          or b.display_name ilike '%' || replace(replace(btrim(p_query), '%', ''), '_', '') || '%'
          or b.headline ilike '%' || replace(replace(btrim(p_query), '%', ''), '_', '') || '%')
     and (p_skill is null or exists (
           select 1 from public.user_skill_stats st join public.skills s on s.id = st.skill_id
            where st.user_id = b.id and s.slug = p_skill and st.xp > 0
              and st.level >= coalesce(p_min_level, 1)))
     and (p_job_status is null or b.job_status = p_job_status)
     and (p_country is null or btrim(p_country) = '' or lower(b.country) = lower(btrim(p_country)))
     and (not coalesce(p_verified_only, false) or b.verified_count > 0)
     and (p_min_rating is null or coalesce(b.rating, 0) >= p_min_rating)
   order by b.verified_count desc, b.rating desc nulls last, b.username
   limit least(greatest(coalesce(p_limit, 20), 1), 50) offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

-- May this viewer open this portfolio file? (owner, or visible portfolio and,
-- for qualification proofs, qualifications visible to them)
create or replace function public.portfolio_file_access(p_file uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select f.storage_path
    from public.portfolio_files f
    join public.portfolios po on po.user_id = f.user_id
   where f.id = p_file
     and private.portfolio_visible_to(f.user_id, (select auth.uid()))
     and (f.qualification_id is null
          or private.field_shown(po.qualifications_visibility, f.user_id, (select auth.uid())));
$$;

-- ---------------------------------------------------------------------------
-- Hire requests, contact details and reviews (service_role, actor passed in)
-- ---------------------------------------------------------------------------
create or replace function public.send_hire_request(p_client uuid, p_username text, p_title text, p_message text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_learner uuid;
  v_id uuid;
begin
  if not private.is_active_client(p_client) then
    raise exception 'clients_only' using errcode = '42501';
  end if;
  select id into v_learner from public.profiles where username = lower(btrim(p_username));
  if v_learner is null or not private.portfolio_visible_to(v_learner, p_client) or v_learner = p_client then
    raise exception 'profile_not_found' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.hire_requests where client_id = p_client and learner_id = v_learner and status = 'pending') then
    raise exception 'request_pending' using errcode = 'P0001';
  end if;
  insert into public.hire_requests (client_id, learner_id, title, message)
  values (p_client, v_learner, btrim(p_title), btrim(p_message))
  returning id into v_id;
  perform private.notify(v_learner, 'hire_request', 'New hire request from ' || private.display_name(p_client),
                         btrim(p_title), '/requests');
  return v_id;
end;
$$;

create or replace function public.respond_hire_request(p_learner uuid, p_request uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.hire_requests;
begin
  select * into r from public.hire_requests where id = p_request for update;
  if r.id is null or r.learner_id <> p_learner then
    raise exception 'request_not_found' using errcode = 'P0002';
  end if;
  if r.status <> 'pending' then
    raise exception 'request_closed' using errcode = 'P0001';
  end if;
  if p_accept and private.is_blocked_between(r.client_id, r.learner_id) then
    raise exception 'blocked' using errcode = '42501';
  end if;
  update public.hire_requests
     set status = case when p_accept then 'accepted' else 'declined' end::public.hire_request_status,
         responded_at = now()
   where id = r.id;
  perform private.notify(r.client_id, 'hire_response',
    private.display_name(r.learner_id) || case when p_accept then ' accepted your request' else ' declined your request' end,
    r.title, '/requests');
end;
$$;

create or replace function public.withdraw_hire_request(p_client uuid, p_request uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.hire_requests set status = 'withdrawn', responded_at = now()
   where id = p_request and client_id = p_client and status = 'pending';
  if not found then
    raise exception 'request_not_found' using errcode = 'P0002';
  end if;
end;
$$;

-- Either side marks an accepted job as finished; then the client can review.
create or replace function public.complete_hire_request(p_user uuid, p_request uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.hire_requests;
begin
  select * into r from public.hire_requests where id = p_request for update;
  if r.id is null or p_user not in (r.client_id, r.learner_id) then
    raise exception 'request_not_found' using errcode = 'P0002';
  end if;
  if r.status <> 'accepted' then
    raise exception 'request_not_accepted' using errcode = 'P0001';
  end if;
  update public.hire_requests set status = 'completed', completed_at = now() where id = r.id;
  perform private.notify(case when p_user = r.client_id then r.learner_id else r.client_id end,
    'hire_completed', 'Job marked as finished', r.title, '/requests');
end;
$$;

-- Contact details for the client of an accepted request (the browser calls this
-- with its own session; nobody else ever gets a row).
create or replace function public.hire_request_contact(p_request uuid)
returns table (email text, phone text)
language sql
stable
security definer
set search_path = ''
as $$
  select c.email, c.phone
    from public.hire_requests r
    join public.portfolio_contacts c on c.user_id = r.learner_id
   where r.id = p_request
     and r.client_id = (select auth.uid())
     and r.status in ('accepted', 'completed')
     and not private.is_blocked_between(r.client_id, r.learner_id);
$$;

create or replace function public.leave_review(p_client uuid, p_request uuid, p_rating integer, p_comment text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.hire_requests;
  v_id uuid;
begin
  select * into r from public.hire_requests where id = p_request for update;
  if r.id is null or r.client_id <> p_client then
    raise exception 'request_not_found' using errcode = 'P0002';
  end if;
  if r.status <> 'completed' then
    raise exception 'job_not_finished' using errcode = 'P0001';
  end if;
  if private.hiring_suspended(p_client) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_rating is null or p_rating not between 1 and 5 then
    raise exception 'invalid_rating' using errcode = 'invalid_parameter_value';
  end if;
  if exists (select 1 from public.talent_reviews where request_id = r.id) then
    raise exception 'already_reviewed' using errcode = 'P0001';
  end if;
  insert into public.talent_reviews (request_id, client_id, learner_id, rating, comment)
  values (r.id, r.client_id, r.learner_id, p_rating, coalesce(btrim(p_comment), ''))
  returning id into v_id;
  perform private.notify(r.learner_id, 'review', private.display_name(p_client) || ' left you a review',
                         p_rating || ' out of 5 stars', '/requests');
  return v_id;
end;
$$;

create or replace function public.reply_to_review(p_learner uuid, p_review uuid, p_reply text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.talent_reviews set reply = btrim(p_reply), replied_at = now()
   where id = p_review and learner_id = p_learner and reply is null
     and char_length(btrim(coalesce(p_reply, ''))) between 1 and 2000;
  if not found then
    raise exception 'cannot_reply' using errcode = 'P0001';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Block, report, notifications
-- ---------------------------------------------------------------------------
create or replace function public.block_user(p_user uuid, p_username text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_target uuid;
begin
  select id into v_target from public.profiles where username = lower(btrim(p_username));
  if v_target is null or v_target = p_user then
    raise exception 'user_not_found' using errcode = 'P0002';
  end if;
  insert into public.blocks (blocker_id, blocked_id) values (p_user, v_target) on conflict do nothing;
  -- Open requests between them end now.
  update public.hire_requests set status = case when client_id = p_user then 'withdrawn' else 'declined' end::public.hire_request_status,
         responded_at = now()
   where status = 'pending'
     and ((client_id = p_user and learner_id = v_target) or (client_id = v_target and learner_id = p_user));
  return v_target;
end;
$$;

create or replace function public.unblock_user(p_user uuid, p_target uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.blocks where blocker_id = p_user and blocked_id = p_target;
$$;

create or replace function public.file_report(
  p_reporter uuid, p_kind public.report_target, p_target uuid, p_reason public.report_reason, p_details text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid;
  v_id uuid;
  a record;
begin
  -- The reporter must be able to see what they report.
  if p_kind = 'profile' then
    if not private.portfolio_visible_to(p_target, p_reporter) or p_target = p_reporter then
      raise exception 'target_not_found' using errcode = 'P0002';
    end if;
    v_user := p_target;
  elsif p_kind = 'review' then
    select r.learner_id into v_user from public.talent_reviews r
     where r.id = p_target and (r.learner_id = p_reporter or (not r.hidden and private.portfolio_visible_to(r.learner_id, p_reporter)));
    if v_user is null then
      raise exception 'target_not_found' using errcode = 'P0002';
    end if;
    select client_id into v_user from public.talent_reviews where id = p_target;
  else
    select case when r.client_id = p_reporter then r.learner_id else r.client_id end into v_user
      from public.hire_requests r where r.id = p_target and p_reporter in (r.client_id, r.learner_id);
    if v_user is null then
      raise exception 'target_not_found' using errcode = 'P0002';
    end if;
  end if;
  insert into public.reports (reporter_id, target_kind, target_id, target_user_id, reason, details)
  values (p_reporter, p_kind, p_target, v_user, p_reason, coalesce(btrim(p_details), ''))
  on conflict (reporter_id, target_kind, target_id) where status = 'open' do nothing
  returning id into v_id;
  if v_id is not null then
    for a in select user_id from public.user_roles where role = 'admin' loop
      perform private.notify(a.user_id, 'report', 'New report to review', p_kind::text || ': ' || p_reason::text,
                             '/admin/moderation');
    end loop;
  end if;
  return v_id;
end;
$$;

create or replace function public.mark_notifications_read(p_ids bigint[] default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  update public.notifications set read_at = now()
   where user_id = (select auth.uid()) and read_at is null and (p_ids is null or id = any (p_ids));
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- ---------------------------------------------------------------------------
-- Moderation (admins)
-- ---------------------------------------------------------------------------
create or replace function public.moderate(
  p_admin uuid, p_action text, p_target uuid, p_reason text, p_report uuid default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_reason text := left(coalesce(btrim(p_reason), ''), 500);
  v_user uuid;
begin
  if not private.is_admin(p_admin) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_action = 'hide_portfolio' then
    update public.portfolios set hidden_by_admin = true, hidden_reason = v_reason where user_id = p_target;
    if not found then raise exception 'target_not_found' using errcode = 'P0002'; end if;
    perform private.notify(p_target, 'moderation', 'Your portfolio was hidden by a moderator', v_reason, '/settings/portfolio');
  elsif p_action = 'show_portfolio' then
    update public.portfolios set hidden_by_admin = false, hidden_reason = null where user_id = p_target;
    if not found then raise exception 'target_not_found' using errcode = 'P0002'; end if;
    perform private.notify(p_target, 'moderation', 'Your portfolio is visible again', '', '/settings/portfolio');
  elsif p_action in ('hide_review', 'show_review') then
    update public.talent_reviews set hidden = (p_action = 'hide_review') where id = p_target
    returning learner_id into v_user;
    if v_user is null then raise exception 'target_not_found' using errcode = 'P0002'; end if;
  elsif p_action = 'suspend_hiring' then
    if not exists (select 1 from public.profiles where id = p_target) then
      raise exception 'target_not_found' using errcode = 'P0002';
    end if;
    insert into public.hiring_restrictions (user_id, suspended, reason, updated_by)
    values (p_target, true, v_reason, p_admin)
    on conflict (user_id) do update set suspended = true, reason = excluded.reason, updated_by = excluded.updated_by;
    update public.hire_requests set status = 'withdrawn', responded_at = now()
     where status = 'pending' and (client_id = p_target or learner_id = p_target);
    perform private.notify(p_target, 'moderation', 'Your hiring access was suspended', v_reason, null);
  elsif p_action = 'restore_hiring' then
    update public.hiring_restrictions set suspended = false, reason = v_reason, updated_by = p_admin where user_id = p_target;
    perform private.notify(p_target, 'moderation', 'Your hiring access was restored', '', null);
  elsif p_action <> 'dismiss' then
    raise exception 'unknown_action' using errcode = 'invalid_parameter_value';
  end if;

  if p_report is not null then
    update public.reports
       set status = case when p_action = 'dismiss' then 'dismissed' else 'actioned' end::public.report_status,
           resolution = coalesce(nullif(v_reason, ''), p_action), resolved_by = p_admin, resolved_at = now()
     where id = p_report and status = 'open';
  end if;
  insert into public.audit_log (actor_id, action, target_type, target_id, details)
  values (p_admin, 'moderation.' || p_action, 'user_or_content', p_target::text,
          jsonb_build_object('reason', v_reason, 'report', p_report));
end;
$$;

-- ---------------------------------------------------------------------------
-- Storage: private bucket, no user policies (server hands out signed links)
-- ---------------------------------------------------------------------------
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('portfolio', 'portfolio', false, 10485760,
            array['application/pdf', 'image/png', 'image/jpeg', 'image/webp'])
    on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
                                   allowed_mime_types = excluded.allowed_mime_types;
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- RLS and grants
-- ---------------------------------------------------------------------------
alter table public.portfolios enable row level security;
alter table public.portfolio_contacts enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.qualifications enable row level security;
alter table public.portfolio_files enable row level security;
alter table public.client_profiles enable row level security;
alter table public.hiring_restrictions enable row level security;
alter table public.blocks enable row level security;
alter table public.hire_requests enable row level security;
alter table public.talent_reviews enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;

revoke all on
  public.portfolios, public.portfolio_contacts, public.portfolio_items, public.qualifications, public.portfolio_files,
  public.client_profiles, public.hiring_restrictions, public.blocks, public.hire_requests, public.talent_reviews,
  public.notifications, public.reports
  from anon, authenticated;
grant all on
  public.portfolios, public.portfolio_contacts, public.portfolio_items, public.qualifications, public.portfolio_files,
  public.client_profiles, public.hiring_restrictions, public.blocks, public.hire_requests, public.talent_reviews,
  public.notifications, public.reports
  to service_role;

-- Owners manage their own portfolio rows. (Admin flag and publish time: server only.)
grant select on public.portfolios to authenticated;
grant insert (user_id, is_public, headline, about, city, country, location_visibility, job_status,
              job_status_visibility, qualifications_visibility) on public.portfolios to authenticated;
grant update (is_public, headline, about, city, country, location_visibility, job_status,
              job_status_visibility, qualifications_visibility) on public.portfolios to authenticated;
create policy "portfolios: owner reads" on public.portfolios for select to authenticated
  using (user_id = (select auth.uid()));
create policy "portfolios: owner creates" on public.portfolios for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "portfolios: owner updates" on public.portfolios for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant select, delete on public.portfolio_contacts to authenticated;
grant insert (user_id, email, phone) on public.portfolio_contacts to authenticated;
grant update (email, phone) on public.portfolio_contacts to authenticated;
create policy "portfolio_contacts: owner reads" on public.portfolio_contacts for select to authenticated
  using (user_id = (select auth.uid()));
create policy "portfolio_contacts: owner creates" on public.portfolio_contacts for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "portfolio_contacts: owner updates" on public.portfolio_contacts for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "portfolio_contacts: owner deletes" on public.portfolio_contacts for delete to authenticated
  using (user_id = (select auth.uid()));

grant select, delete on public.portfolio_items, public.qualifications to authenticated;
grant insert (user_id, title, description, url, position), update (title, description, url, position)
  on public.portfolio_items to authenticated;
grant insert (user_id, title, institution, year, position), update (title, institution, year, position)
  on public.qualifications to authenticated;
create policy "portfolio_items: owner reads" on public.portfolio_items for select to authenticated
  using (user_id = (select auth.uid()));
create policy "portfolio_items: owner creates" on public.portfolio_items for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "portfolio_items: owner updates" on public.portfolio_items for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "portfolio_items: owner deletes" on public.portfolio_items for delete to authenticated
  using (user_id = (select auth.uid()));
create policy "qualifications: owner reads" on public.qualifications for select to authenticated
  using (user_id = (select auth.uid()));
create policy "qualifications: owner creates" on public.qualifications for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "qualifications: owner updates" on public.qualifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "qualifications: owner deletes" on public.qualifications for delete to authenticated
  using (user_id = (select auth.uid()));

-- Files: owners read their list; uploads and deletes go through the server.
grant select on public.portfolio_files to authenticated;
create policy "portfolio_files: owner reads" on public.portfolio_files for select to authenticated
  using (user_id = (select auth.uid()));

grant select on public.client_profiles to authenticated;
grant insert (user_id, company_name, website), update (company_name, website) on public.client_profiles to authenticated;
create policy "client_profiles: owner reads" on public.client_profiles for select to authenticated
  using (user_id = (select auth.uid()));
create policy "client_profiles: owner creates" on public.client_profiles for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "client_profiles: owner updates" on public.client_profiles for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant select on public.hiring_restrictions to authenticated;
create policy "hiring_restrictions: owner reads" on public.hiring_restrictions for select to authenticated
  using (user_id = (select auth.uid()));

grant select on public.blocks to authenticated;
create policy "blocks: blocker reads" on public.blocks for select to authenticated
  using (blocker_id = (select auth.uid()));

grant select on public.hire_requests to authenticated;
create policy "hire_requests: the two sides read" on public.hire_requests for select to authenticated
  using ((select auth.uid()) in (client_id, learner_id));

grant select on public.talent_reviews to authenticated;
create policy "talent_reviews: the two sides read" on public.talent_reviews for select to authenticated
  using ((select auth.uid()) in (client_id, learner_id));

grant select on public.notifications to authenticated;
create policy "notifications: owner reads" on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));

grant select on public.reports to authenticated;
create policy "reports: reporter reads" on public.reports for select to authenticated
  using (reporter_id = (select auth.uid()));

-- Functions -----------------------------------------------------------------
revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.lesson_is_public(uuid), private.course_is_public(uuid),
  private.hackathon_visible(uuid), private.can_organize(uuid, uuid) to anon, authenticated;
grant execute on function private.is_team_member(uuid), private.is_team_manager(uuid, uuid),
  private.team_role_of(uuid, uuid), private.can_organize(uuid, uuid), private.is_hackathon_judge(uuid, uuid),
  private.in_registration(uuid, uuid, boolean) to authenticated;
grant execute on function private.is_github_repo_url(text) to authenticated, service_role;

revoke execute on function
  public.public_portfolio(text), public.search_talent(text, text, integer, public.job_status, text, boolean, numeric, integer, integer),
  public.portfolio_file_access(uuid), public.send_hire_request(uuid, text, text, text),
  public.respond_hire_request(uuid, uuid, boolean), public.withdraw_hire_request(uuid, uuid),
  public.complete_hire_request(uuid, uuid), public.hire_request_contact(uuid),
  public.leave_review(uuid, uuid, integer, text), public.reply_to_review(uuid, uuid, text),
  public.block_user(uuid, text), public.unblock_user(uuid, uuid),
  public.file_report(uuid, public.report_target, uuid, public.report_reason, text),
  public.mark_notifications_read(bigint[]), public.moderate(uuid, text, uuid, text, uuid)
  from public, anon, authenticated;
grant execute on function
  public.public_portfolio(text), public.search_talent(text, text, integer, public.job_status, text, boolean, numeric, integer, integer),
  public.portfolio_file_access(uuid), public.send_hire_request(uuid, text, text, text),
  public.respond_hire_request(uuid, uuid, boolean), public.withdraw_hire_request(uuid, uuid),
  public.complete_hire_request(uuid, uuid), public.hire_request_contact(uuid),
  public.leave_review(uuid, uuid, integer, text), public.reply_to_review(uuid, uuid, text),
  public.block_user(uuid, text), public.unblock_user(uuid, uuid),
  public.file_report(uuid, public.report_target, uuid, public.report_reason, text),
  public.mark_notifications_read(bigint[]), public.moderate(uuid, text, uuid, text, uuid)
  to service_role;
-- Read helpers that apply the rules with the caller's own session.
grant execute on function public.public_portfolio(text), public.portfolio_file_access(uuid) to anon, authenticated;
grant execute on function
  public.search_talent(text, text, integer, public.job_status, text, boolean, numeric, integer, integer),
  public.hire_request_contact(uuid), public.mark_notifications_read(bigint[]) to authenticated;
