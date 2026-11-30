-- Community: opt-in member directory with full stats, profile pictures,
-- connection requests and one-to-one messages.
--
-- Rules (decisions 2026-11-30):
--   * Adults only. Only adult learners can switch a community profile on; only
--     signed-in adults can browse the directory, open profiles, connect or message.
--   * Off by default. A profile is listed only while switched on, its owner is an
--     adult learner, not suspended from hiring/community by a moderator; blocked
--     people never see each other.
--   * Messaging starts with a connection request; messages flow only inside an
--     accepted connection with no block between the two. Only the two people
--     in a conversation can read it.
--   * Profile pictures: private bucket, path set only by the server after it
--     checked the image; shown only to people who may see that person anyway.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create type public.connection_status as enum ('pending', 'accepted', 'declined');

create table public.community_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  is_listed boolean not null default false,
  headline text not null default '' check (char_length(headline) <= 120),
  open_to_collaborate boolean not null default false,
  collaborate_note text not null default '' check (char_length(collaborate_note) <= 300),
  hidden_by_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.connections (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles (id) on delete cascade,
  addressee_id uuid not null references public.profiles (id) on delete cascade,
  note text not null default '' check (char_length(note) <= 300),
  status public.connection_status not null default 'pending',
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  last_message_at timestamptz,
  check (requester_id <> addressee_id)
);
-- One live (pending or accepted) connection per pair, whoever asked.
create unique index connections_one_live on public.connections
  (least(requester_id, addressee_id), greatest(requester_id, addressee_id)) where status in ('pending', 'accepted');
create index connections_addressee_idx on public.connections (addressee_id, status);
create index connections_requester_idx on public.connections (requester_id, status);

create table public.direct_messages (
  id bigint generated always as identity primary key,
  connection_id uuid not null references public.connections (id) on delete cascade,
  sender_id uuid references public.profiles (id) on delete set null,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index direct_messages_connection_idx on public.direct_messages (connection_id, id);

create trigger community_profiles_set_updated_at before update on public.community_profiles
  for each row execute function private.set_updated_at();

insert into public.game_settings (key, value, description) values
  ('community.request_cooldown_days', '30', 'Days before someone can ask again after a declined connection request')
on conflict (key) do nothing;

-- Only adult learners can be listed.
create or replace function private.community_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.is_listed and (
    not private.is_adult(new.user_id)
    or not exists (select 1 from public.profiles where id = new.user_id and account_type = 'learner' and onboarded_at is not null)
  ) then
    raise exception 'community_adults_only' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
create trigger community_profiles_guard before insert or update on public.community_profiles
  for each row execute function private.community_guard();

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
-- A signed-in, onboarded adult (learner or client): may browse, connect, message.
create or replace function private.is_adult_member(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_user is not null
     and exists (select 1 from public.profiles where id = p_user and onboarded_at is not null)
     and private.is_adult(p_user);
$$;

create or replace function private.community_listed(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.community_profiles c
      join public.profiles p on p.id = c.user_id
     where c.user_id = p_user and c.is_listed and not c.hidden_by_admin
       and p.account_type = 'learner' and p.onboarded_at is not null)
     and private.is_adult(p_user)
     and not private.hiring_suspended(p_user);
$$;

-- Never null: the owner, or a listed profile seen by a signed-in adult with no block.
create or replace function private.community_visible_to(p_owner uuid, p_viewer uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(p_owner = p_viewer, false)
      or coalesce(private.is_adult_member(p_viewer)
                  and private.community_listed(p_owner)
                  and not private.is_blocked_between(p_owner, p_viewer), false);
$$;

create or replace function private.connection_between(p_a uuid, p_b uuid)
returns public.connections
language sql
stable
security definer
set search_path = ''
as $$
  select * from public.connections
   where least(requester_id, addressee_id) = least(p_a, p_b)
     and greatest(requester_id, addressee_id) = greatest(p_a, p_b)
     and status in ('pending', 'accepted')
   limit 1;
$$;

create or replace function private.is_connection_member(p_connection uuid, p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.connections
                  where id = p_connection and p_user in (requester_id, addressee_id));
$$;

-- Who may see someone's picture: themselves, anyone who may see their
-- community profile or portfolio, their accepted connections, current
-- teammates, and the other side of a hire request. Never null.
create or replace function private.avatar_visible_to(p_owner uuid, p_viewer uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(p_owner = p_viewer, false)
      or private.community_visible_to(p_owner, p_viewer)
      or private.portfolio_visible_to(p_owner, p_viewer)
      or coalesce(not private.is_blocked_between(p_owner, p_viewer) and (
           exists (select 1 from public.connections
                    where status = 'accepted'
                      and ((requester_id = p_owner and addressee_id = p_viewer)
                        or (requester_id = p_viewer and addressee_id = p_owner)))
        or exists (select 1 from public.team_members a join public.team_members b on a.team_id = b.team_id
                    where a.user_id = p_owner and b.user_id = p_viewer and a.left_at is null and b.left_at is null)
        or exists (select 1 from public.hire_requests
                    where (client_id = p_owner and learner_id = p_viewer) or (client_id = p_viewer and learner_id = p_owner))
      ), false);
$$;

-- ---------------------------------------------------------------------------
-- Reading (the caller's own session; rules applied inside)
-- ---------------------------------------------------------------------------
create or replace function public.community_search(
  p_query text default null,
  p_skill text default null,
  p_min_skill_level integer default null,
  p_min_level integer default null,
  p_verified_only boolean default false,
  p_min_rating numeric default null,
  p_open_only boolean default false,
  p_limit integer default 24,
  p_offset integer default 0
)
returns table (user_id uuid, username text, display_name text, headline text, has_avatar boolean,
               level integer, total_xp integer, open_to_collaborate boolean, rating numeric,
               review_count bigint, verified_count bigint, top_skills jsonb, connection text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_viewer uuid := (select auth.uid());
begin
  if not private.is_adult_member(v_viewer) then
    raise exception 'adults_only' using errcode = '42501';
  end if;
  return query
  with base as (
    select pr.id, pr.username, coalesce(pr.display_name, pr.username) as display_name, c.headline,
           pr.avatar_path is not null as has_avatar,
           coalesce(s.level, 1) as level, coalesce(s.total_xp, 0) as total_xp, c.open_to_collaborate,
           (select round(avg(r.rating)::numeric, 1) from public.talent_reviews r where r.learner_id = pr.id and not r.hidden) as rating,
           (select count(*) from public.talent_reviews r where r.learner_id = pr.id and not r.hidden) as review_count,
           (select count(*) from public.project_completions pc where pc.user_id = pr.id)
             + (select count(*) from public.event_medals m where m.user_id = pr.id) as verified_count
      from public.community_profiles c
      join public.profiles pr on pr.id = c.user_id
      left join public.user_stats s on s.user_id = pr.id
     where private.community_listed(c.user_id)
       and not private.is_blocked_between(c.user_id, v_viewer)
       and c.user_id <> v_viewer
  )
  select b.id, b.username, b.display_name, b.headline, b.has_avatar, b.level, b.total_xp, b.open_to_collaborate,
         b.rating, b.review_count, b.verified_count,
         coalesce((select jsonb_agg(jsonb_build_object('name', sk.name, 'slug', sk.slug, 'level', st.level)
                                    order by st.level desc, sk.position)
                     from public.user_skill_stats st join public.skills sk on sk.id = st.skill_id
                    where st.user_id = b.id and st.xp > 0), '[]'::jsonb),
         (select case when cn.status = 'accepted' then 'connected'
                      when cn.requester_id = v_viewer then 'sent' else 'received' end
            from private.connection_between(b.id, v_viewer) cn where cn.id is not null)
    from base b
   where (p_query is null or btrim(p_query) = ''
          or b.display_name ilike '%' || replace(replace(btrim(p_query), '%', ''), '_', '') || '%'
          or b.username ilike '%' || replace(replace(btrim(p_query), '%', ''), '_', '') || '%'
          or b.headline ilike '%' || replace(replace(btrim(p_query), '%', ''), '_', '') || '%')
     and (p_skill is null or exists (
           select 1 from public.user_skill_stats st join public.skills sk on sk.id = st.skill_id
            where st.user_id = b.id and sk.slug = p_skill and st.xp > 0
              and st.level >= coalesce(p_min_skill_level, 1)))
     and (p_min_level is null or b.level >= p_min_level)
     and (not coalesce(p_verified_only, false) or b.verified_count > 0)
     and (p_min_rating is null or coalesce(b.rating, 0) >= p_min_rating)
     and (not coalesce(p_open_only, false) or b.open_to_collaborate)
   order by b.verified_count desc, b.level desc, b.total_xp desc, b.username
   limit least(greatest(coalesce(p_limit, 24), 1), 48) offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

-- Everything someone has earned on the site, for a viewer who may see it.
create or replace function public.community_profile(p_username text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_viewer uuid := (select auth.uid());
  v_user uuid;
  pr public.profiles;
  cp public.community_profiles;
  st public.user_stats;
  cn public.connections;
begin
  select id into v_user from public.profiles where username = lower(btrim(p_username));
  if v_user is null or not private.community_visible_to(v_user, v_viewer) then
    return null;
  end if;
  select * into pr from public.profiles where id = v_user;
  select * into cp from public.community_profiles where user_id = v_user;
  select * into st from public.user_stats where user_id = v_user;
  select * into cn from private.connection_between(v_user, v_viewer);
  return jsonb_build_object(
    'user_id', v_user,
    'username', pr.username,
    'display_name', coalesce(pr.display_name, pr.username),
    'bio', coalesce(pr.bio, ''),
    'has_avatar', pr.avatar_path is not null,
    'headline', coalesce(cp.headline, ''),
    'is_listed', coalesce(cp.is_listed, false),
    'hidden_by_admin', coalesce(cp.hidden_by_admin, false),
    'open_to_collaborate', coalesce(cp.open_to_collaborate, false),
    'collaborate_note', coalesce(cp.collaborate_note, ''),
    'is_owner', v_user = v_viewer,
    'member_since', pr.created_at,
    'has_portfolio', v_user <> v_viewer and private.portfolio_visible_to(v_user, v_viewer),
    'connection', case when cn.id is null then null else jsonb_build_object(
        'id', cn.id, 'status', cn.status, 'sent_by_me', cn.requester_id = v_viewer) end,
    'stats', jsonb_build_object(
        'level', coalesce(st.level, 1), 'total_xp', coalesce(st.total_xp, 0), 'points', coalesce(st.points, 0),
        'current_streak', coalesce(st.current_streak, 0), 'longest_streak', coalesce(st.longest_streak, 0),
        'lessons_completed', (select count(*) from public.lesson_completions where user_id = v_user),
        'problems_solved', (select count(distinct problem_id) from public.submissions
                             where user_id = v_user and status = 'accepted'),
        'courses_completed', (select count(*) from public.courses co
                               where exists (select 1 from public.modules m join public.lessons l on l.module_id = m.id
                                              where m.course_id = co.id and l.status = 'published')
                                 and not exists (select 1 from public.modules m join public.lessons l on l.module_id = m.id
                                                  where m.course_id = co.id and l.status = 'published'
                                                    and not exists (select 1 from public.lesson_completions lc
                                                                     where lc.lesson_id = l.id and lc.user_id = v_user))),
        'teams', (select count(*) from public.team_members where user_id = v_user and left_at is null),
        'hackathons_entered', (select count(distinct r.hackathon_id) from public.hackathon_registrations r
                                where r.user_id = v_user
                                   or exists (select 1 from public.team_members tm
                                               where tm.team_id = r.team_id and tm.user_id = v_user))),
    'medals', coalesce((select jsonb_agg(medal order by awarded_at) from public.user_medals where user_id = v_user), '[]'::jsonb),
    'skills', coalesce((
      select jsonb_agg(jsonb_build_object('name', sk.name, 'level', us.level, 'xp', us.xp) order by us.level desc, sk.position)
        from public.user_skill_stats us join public.skills sk on sk.id = us.skill_id
       where us.user_id = v_user and us.xp > 0), '[]'::jsonb),
    'verified_projects', coalesce((
      select jsonb_agg(jsonb_build_object('title', p.title, 'slug', p.slug, 'verified_at', c.verified_at) order by c.verified_at desc)
        from public.project_completions c join public.projects p on p.id = c.project_id
       where c.user_id = v_user), '[]'::jsonb),
    'event_medals', coalesce((
      select jsonb_agg(jsonb_build_object('hackathon', h.title, 'slug', h.slug, 'medal', m.medal) order by m.awarded_at desc)
        from public.event_medals m join public.hackathons h on h.id = m.hackathon_id
       where m.user_id = v_user), '[]'::jsonb),
    'best_team_tier', (select ts.tier from public.team_members tm join public.team_stats ts on ts.team_id = tm.team_id
                        where tm.user_id = v_user and tm.left_at is null
                        order by ts.total_xp desc limit 1),
    'rating', (select jsonb_build_object('average', round(avg(r.rating)::numeric, 1), 'count', count(*))
                 from public.talent_reviews r where r.learner_id = v_user and not r.hidden),
    'reviews', coalesce((
      select jsonb_agg(jsonb_build_object('id', r.id, 'rating', r.rating, 'comment', r.comment, 'reply', r.reply,
                                          'client', private.display_name(r.client_id), 'created_at', r.created_at)
                       order by r.created_at desc)
        from (select * from public.talent_reviews r0 where r0.learner_id = v_user and not r0.hidden
               order by r0.created_at desc limit 10) r), '[]'::jsonb)
  );
end;
$$;

-- The storage path of someone's picture, if this viewer may see it.
create or replace function public.avatar_access(p_username text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.avatar_path from public.profiles p
   where p.username = lower(btrim(p_username)) and p.avatar_path is not null
     and private.avatar_visible_to(p.id, (select auth.uid()));
$$;

-- The viewer's conversations, newest first, with the other person's name.
create or replace function public.my_connections()
returns table (id uuid, status public.connection_status, sent_by_me boolean, note text, created_at timestamptz,
               last_message_at timestamptz, other_id uuid, other_username text, other_name text,
               other_has_avatar boolean, blocked boolean, unread bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select c.id, c.status, c.requester_id = (select auth.uid()), c.note, c.created_at, c.last_message_at,
         o.id, o.username, coalesce(o.display_name, o.username), o.avatar_path is not null,
         private.is_blocked_between(c.requester_id, c.addressee_id),
         (select count(*) from public.notifications n
           where n.user_id = (select auth.uid()) and n.kind = 'message' and n.read_at is null
             and n.link = '/messages/' || c.id::text)
    from public.connections c
    join public.profiles o on o.id = case when c.requester_id = (select auth.uid()) then c.addressee_id else c.requester_id end
   where (select auth.uid()) in (c.requester_id, c.addressee_id)
     and c.status in ('pending', 'accepted')
   order by coalesce(c.last_message_at, c.responded_at, c.created_at) desc;
$$;

-- ---------------------------------------------------------------------------
-- Writes (service_role; actor passed in by trusted server code)
-- ---------------------------------------------------------------------------
create or replace function public.send_connection_request(p_user uuid, p_username text, p_note text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_target uuid;
  v_id uuid;
begin
  if not private.is_adult_member(p_user) or private.hiring_suspended(p_user) then
    raise exception 'adults_only' using errcode = '42501';
  end if;
  select id into v_target from public.profiles where username = lower(btrim(p_username));
  if v_target is null or v_target = p_user or not private.community_visible_to(v_target, p_user) then
    raise exception 'profile_not_found' using errcode = 'P0002';
  end if;
  if (private.connection_between(p_user, v_target)).id is not null then
    raise exception 'already_connected' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.connections
              where requester_id = p_user and addressee_id = v_target and status = 'declined'
                and responded_at > now() - make_interval(days => private.setting_int('community.request_cooldown_days'))) then
    raise exception 'recently_declined' using errcode = 'P0001';
  end if;
  insert into public.connections (requester_id, addressee_id, note)
  values (p_user, v_target, left(coalesce(btrim(p_note), ''), 300))
  returning id into v_id;
  perform private.notify(v_target, 'connection_request',
    private.display_name(p_user) || ' wants to connect', left(coalesce(btrim(p_note), ''), 200), '/messages');
  return v_id;
end;
$$;

create or replace function public.respond_connection(p_user uuid, p_connection uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  c public.connections;
begin
  select * into c from public.connections where id = p_connection for update;
  if c.id is null or c.addressee_id <> p_user then
    raise exception 'connection_not_found' using errcode = 'P0002';
  end if;
  if c.status <> 'pending' then
    raise exception 'connection_closed' using errcode = 'P0001';
  end if;
  if p_accept and private.is_blocked_between(c.requester_id, c.addressee_id) then
    raise exception 'blocked' using errcode = '42501';
  end if;
  update public.connections
     set status = case when p_accept then 'accepted' else 'declined' end::public.connection_status, responded_at = now()
   where id = c.id;
  if p_accept then
    perform private.notify(c.requester_id, 'connection_accepted',
      private.display_name(p_user) || ' accepted your connection request', '', '/messages/' || c.id::text);
  end if;
end;
$$;

-- Either side ends a connection (or the requester withdraws a pending one).
create or replace function public.remove_connection(p_user uuid, p_connection uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.connections
   where id = p_connection and p_user in (requester_id, addressee_id)
     and (status = 'accepted' or (status = 'pending' and requester_id = p_user));
  if not found then
    raise exception 'connection_not_found' using errcode = 'P0002';
  end if;
end;
$$;

create or replace function public.send_direct_message(p_user uuid, p_connection uuid, p_body text)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  c public.connections;
  v_other uuid;
  v_id bigint;
  v_link text := '/messages/' || p_connection::text;
begin
  select * into c from public.connections where id = p_connection for update;
  if c.id is null or p_user not in (c.requester_id, c.addressee_id) then
    raise exception 'connection_not_found' using errcode = 'P0002';
  end if;
  if c.status <> 'accepted' then
    raise exception 'not_connected' using errcode = 'P0001';
  end if;
  v_other := case when c.requester_id = p_user then c.addressee_id else c.requester_id end;
  if private.is_blocked_between(p_user, v_other) or private.hiring_suspended(p_user) then
    raise exception 'blocked' using errcode = '42501';
  end if;
  if char_length(btrim(coalesce(p_body, ''))) not between 1 and 2000 then
    raise exception 'invalid_message' using errcode = 'invalid_parameter_value';
  end if;
  insert into public.direct_messages (connection_id, sender_id, body)
  values (c.id, p_user, btrim(p_body))
  returning id into v_id;
  update public.connections set last_message_at = now() where id = c.id;
  -- One unread notification per conversation, not one per message.
  if not exists (select 1 from public.notifications
                  where user_id = v_other and kind = 'message' and link = v_link and read_at is null) then
    perform private.notify(v_other, 'message', 'New message from ' || private.display_name(p_user), '', v_link);
  end if;
  return v_id;
end;
$$;

-- Opening a conversation marks its message notifications read.
create or replace function public.mark_conversation_read(p_connection uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.notifications set read_at = now()
   where user_id = (select auth.uid()) and kind = 'message' and read_at is null
     and link = '/messages/' || p_connection::text;
$$;

create or replace function public.set_avatar(p_user uuid, p_path text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  if p_path is not null and p_path not like p_user::text || '/%' then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  select avatar_path into v_old from public.profiles where id = p_user for update;
  update public.profiles set avatar_path = p_path where id = p_user;
  return v_old;
end;
$$;

-- Moderation: hide or show a community profile (extends moderate()).
create or replace function public.moderate_community(p_admin uuid, p_target uuid, p_hide boolean, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_admin(p_admin) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  update public.community_profiles set hidden_by_admin = p_hide where user_id = p_target;
  if not found then
    raise exception 'target_not_found' using errcode = 'P0002';
  end if;
  perform private.notify(p_target, 'moderation',
    case when p_hide then 'Your community profile was hidden by a moderator' else 'Your community profile is visible again' end,
    left(coalesce(btrim(p_reason), ''), 500), '/settings/profile');
  insert into public.audit_log (actor_id, action, target_type, target_id, details)
  values (p_admin, case when p_hide then 'moderation.hide_community' else 'moderation.show_community' end,
          'user', p_target::text, jsonb_build_object('reason', left(coalesce(btrim(p_reason), ''), 500)));
end;
$$;

-- Reports: a profile can be reported from the community as well as from a portfolio.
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
    if not (private.portfolio_visible_to(p_target, p_reporter) or private.community_visible_to(p_target, p_reporter))
       or p_target = p_reporter then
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

-- ---------------------------------------------------------------------------
-- Storage: private avatars bucket (server writes, server signs links)
-- ---------------------------------------------------------------------------
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('avatars', 'avatars', false, 2097152, array['image/png', 'image/jpeg', 'image/webp'])
    on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
                                   allowed_mime_types = excluded.allowed_mime_types;
  end if;
end;
$$;

-- Live messages for the two people in a conversation (RLS decides delivery).
do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
  if not exists (select 1 from pg_publication_tables
                  where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'direct_messages') then
    alter publication supabase_realtime add table public.direct_messages;
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- RLS and grants
-- ---------------------------------------------------------------------------
alter table public.community_profiles enable row level security;
alter table public.connections enable row level security;
alter table public.direct_messages enable row level security;

revoke all on public.community_profiles, public.connections, public.direct_messages from anon, authenticated;
grant all on public.community_profiles, public.connections, public.direct_messages to service_role;

grant select on public.community_profiles to authenticated;
grant insert (user_id, is_listed, headline, open_to_collaborate, collaborate_note) on public.community_profiles to authenticated;
grant update (is_listed, headline, open_to_collaborate, collaborate_note) on public.community_profiles to authenticated;
create policy "community_profiles: owner reads" on public.community_profiles for select to authenticated
  using (user_id = (select auth.uid()));
create policy "community_profiles: owner creates" on public.community_profiles for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "community_profiles: owner updates" on public.community_profiles for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant select on public.connections to authenticated;
create policy "connections: the two people read" on public.connections for select to authenticated
  using ((select auth.uid()) in (requester_id, addressee_id));

grant select on public.direct_messages to authenticated;
create policy "direct_messages: the two people read" on public.direct_messages for select to authenticated
  using (private.is_connection_member(connection_id, (select auth.uid())));

-- Profile pictures are set only by the server after it checked the image.
revoke update (avatar_path) on public.profiles from authenticated;

-- Functions -----------------------------------------------------------------
revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.lesson_is_public(uuid), private.course_is_public(uuid),
  private.hackathon_visible(uuid), private.can_organize(uuid, uuid) to anon, authenticated;
grant execute on function private.is_team_member(uuid), private.is_team_manager(uuid, uuid),
  private.team_role_of(uuid, uuid), private.can_organize(uuid, uuid), private.is_hackathon_judge(uuid, uuid),
  private.in_registration(uuid, uuid, boolean), private.is_connection_member(uuid, uuid) to authenticated;
grant execute on function private.is_github_repo_url(text) to authenticated, service_role;

revoke execute on function
  public.community_search(text, text, integer, integer, boolean, numeric, boolean, integer, integer),
  public.community_profile(text), public.avatar_access(text), public.my_connections(),
  public.send_connection_request(uuid, text, text), public.respond_connection(uuid, uuid, boolean),
  public.remove_connection(uuid, uuid), public.send_direct_message(uuid, uuid, text),
  public.mark_conversation_read(uuid), public.set_avatar(uuid, text),
  public.moderate_community(uuid, uuid, boolean, text)
  from public, anon, authenticated;
grant execute on function
  public.community_search(text, text, integer, integer, boolean, numeric, boolean, integer, integer),
  public.community_profile(text), public.avatar_access(text), public.my_connections(),
  public.send_connection_request(uuid, text, text), public.respond_connection(uuid, uuid, boolean),
  public.remove_connection(uuid, uuid), public.send_direct_message(uuid, uuid, text),
  public.mark_conversation_read(uuid), public.set_avatar(uuid, text),
  public.moderate_community(uuid, uuid, boolean, text)
  to service_role;
-- Read helpers that apply the rules with the caller's own session.
grant execute on function public.avatar_access(text) to anon, authenticated;
grant execute on function
  public.community_search(text, text, integer, integer, boolean, numeric, boolean, integer, integer),
  public.community_profile(text), public.my_connections(), public.mark_conversation_read(uuid)
  to authenticated;
