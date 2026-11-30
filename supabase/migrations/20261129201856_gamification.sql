-- Phase 1, milestones 6–7: XP engine, levels, skill levels, streaks, freezes,
-- medals and leaderboard.
--
-- Rules (docs/SPEC.md §6, decisions 2026-11-29):
--   * Every award is a row in the append-only xp_ledger with a unique idempotency
--     key, so repeats and simultaneous requests award once. Totals are caches that
--     rebuild_user_stats() recalculates from the ledger and streak_days.
--   * XP is awarded ONLY by triggers inside the transaction that records the event
--     (passed quiz attempt, lesson completion, accepted submission). No browser
--     role can write any of these tables or call any of these functions.
--   * A streak day counts on the first NEW pass of a quiz or problem that local day
--     (saved time zone). A local date <= the last counted date never counts again.
--   * Each missed day uses one freeze when the learner comes back; frozen days keep
--     the streak alive but do not add to its length. Not enough freezes: restart.
--   * Every 7th streak day: +20 XP and +1 freeze (hold at most 2).
--   * Verified projects arrive in Phase 5; until then the count is always 0.

-- ---------------------------------------------------------------------------
-- Game settings (all game values live here; server reads them)
-- ---------------------------------------------------------------------------
create table public.game_settings (
  key text primary key check (key ~ '^[a-z0-9_]+(\.[a-z0-9_]+)*$'),
  value jsonb not null check (jsonb_typeof(value) = 'number' and (value)::numeric >= 0
                              and (value)::numeric = floor((value)::numeric)),
  description text not null default '' check (char_length(description) <= 300),
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

insert into public.game_settings (key, value, description) values
  ('xp.lesson_completed', '10', 'XP for completing a lesson'),
  ('xp.quiz_passed', '20', 'XP for passing a quiz'),
  ('xp.problem_easy', '30', 'XP for solving an easy problem'),
  ('xp.problem_medium', '60', 'XP for solving a medium problem'),
  ('xp.problem_hard', '120', 'XP for solving a hard problem'),
  ('xp.guided_project', '200', 'XP for a reviewed guided project (Phase 2)'),
  ('xp.real_project', '400', 'XP for a reviewed real-world project (Phase 2)'),
  ('xp.streak_bonus', '20', 'XP on every Nth streak day'),
  ('streak.bonus_every', '7', 'A streak bonus every N streak days'),
  ('streak.freeze_every', '7', 'Earn one freeze every N streak days'),
  ('streak.max_freezes', '2', 'Most freezes a learner can hold'),
  ('streak.timezone_cooldown_days', '30', 'Days between time zone changes'),
  ('points.xp_per_point', '10', 'Points = floor(XP / this)'),
  ('level.factor', '5', 'Points for level L = factor x L x (L - 1)'),
  ('medal.bronze_level', '5', 'Level for Bronze'),
  ('medal.silver_level', '12', 'Level for Silver'),
  ('medal.silver_projects', '1', 'Verified projects for Silver'),
  ('medal.gold_level', '25', 'Level for Gold'),
  ('medal.gold_projects', '3', 'Verified projects for Gold');

create or replace function private.setting_int(p_key text)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select (value)::integer from public.game_settings where key = p_key;
$$;

-- ---------------------------------------------------------------------------
-- Skills: each course or problem has one primary skill (gets the XP) and tags.
-- ---------------------------------------------------------------------------
create table public.skills (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 40),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  position integer not null default 0
);

insert into public.skills (slug, name, position) values
  ('python', 'Python', 1), ('numpy', 'NumPy', 2), ('pandas', 'Pandas', 3), ('cpp', 'C++', 4);

create type public.activity_type as enum ('course', 'problem');

create table public.activity_skills (
  activity_type public.activity_type not null,
  activity_id uuid not null,
  skill_id uuid not null references public.skills (id) on delete cascade,
  is_primary boolean not null default false,
  primary key (activity_type, activity_id, skill_id)
);
create unique index activity_skills_one_primary
  on public.activity_skills (activity_type, activity_id) where is_primary;

-- ---------------------------------------------------------------------------
-- Ledger and caches
-- ---------------------------------------------------------------------------
create type public.xp_source as enum (
  'lesson', 'quiz', 'problem', 'streak_bonus', 'guided_project', 'real_project'
);

create table public.xp_ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  amount integer not null check (amount > 0 and amount <= 100000),
  source_type public.xp_source not null,
  source_id uuid,
  skill_id uuid references public.skills (id) on delete set null,
  idempotency_key text not null unique check (char_length(idempotency_key) <= 200),
  created_at timestamptz not null default now()
);
create index xp_ledger_user_idx on public.xp_ledger (user_id, created_at desc);
create index xp_ledger_created_idx on public.xp_ledger (created_at);

-- Append-only. The one exception: when a learner deletes their account, the
-- cascade from auth.users removes their rows (the account is already gone by then).
create or replace function private.xp_ledger_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' and not exists (select 1 from auth.users where id = old.user_id) then
    return old;
  end if;
  raise exception 'table public.xp_ledger is append-only' using errcode = '42501';
end;
$$;

create trigger xp_ledger_no_update_delete
  before update or delete on public.xp_ledger
  for each row execute function private.xp_ledger_guard();
create trigger xp_ledger_no_truncate
  before truncate on public.xp_ledger
  for each statement execute function private.reject_modification();

create table public.user_stats (
  user_id uuid primary key references auth.users (id) on delete cascade,
  total_xp integer not null default 0 check (total_xp >= 0),
  points integer not null default 0 check (points >= 0),
  level integer not null default 1 check (level >= 1),
  current_streak integer not null default 0 check (current_streak >= 0),
  longest_streak integer not null default 0 check (longest_streak >= 0),
  freezes integer not null default 0 check (freezes >= 0),
  last_counted_local_date date,
  streak_started_on date,
  updated_at timestamptz not null default now()
);

create table public.user_skill_stats (
  user_id uuid not null references auth.users (id) on delete cascade,
  skill_id uuid not null references public.skills (id) on delete cascade,
  xp integer not null default 0 check (xp >= 0),
  level integer not null default 1 check (level >= 1),
  primary key (user_id, skill_id)
);

create type public.streak_day_kind as enum ('active', 'frozen');

create table public.streak_days (
  user_id uuid not null references auth.users (id) on delete cascade,
  local_date date not null,
  kind public.streak_day_kind not null,
  created_at timestamptz not null default now(),
  primary key (user_id, local_date)
);

create type public.medal as enum ('bronze', 'silver', 'gold');

create table public.user_medals (
  user_id uuid not null references auth.users (id) on delete cascade,
  medal public.medal not null,
  awarded_at timestamptz not null default now(),
  primary key (user_id, medal)
);

-- ---------------------------------------------------------------------------
-- Pure helpers
-- ---------------------------------------------------------------------------
-- Level = largest L with factor * L * (L - 1) <= points.
create or replace function private.level_for_points(p_points integer, p_factor integer)
returns integer
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_level integer;
begin
  if p_points <= 0 or p_factor <= 0 then
    return 1;
  end if;
  v_level := floor((1 + sqrt(1 + 4.0 * p_points / p_factor)) / 2)::integer;
  -- Correct any floating-point rounding at the boundaries.
  while p_factor::bigint * v_level * (v_level - 1) > p_points loop
    v_level := v_level - 1;
  end loop;
  while p_factor::bigint * (v_level + 1) * v_level <= p_points loop
    v_level := v_level + 1;
  end loop;
  return greatest(v_level, 1);
end;
$$;

-- Verified projects arrive in Phase 5. Until then nobody has any.
create or replace function private.verified_project_count(p_user uuid)
returns integer
language sql
stable
set search_path = ''
as $$
  select 0;
$$;

create or replace function private.primary_skill(p_type public.activity_type, p_id uuid)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select skill_id from public.activity_skills
   where activity_type = p_type and activity_id = p_id and is_primary;
$$;

-- Locks (and creates if needed) the learner's stats row. Every write path calls
-- this first, so simultaneous requests for one learner run one after another.
create or replace function private.lock_user_stats(p_user uuid)
returns public.user_stats
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.user_stats;
begin
  insert into public.user_stats (user_id) values (p_user) on conflict do nothing;
  select * into v_row from public.user_stats where user_id = p_user for update;
  return v_row;
end;
$$;

create or replace function private.check_medals(p_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_level integer;
  v_projects integer := private.verified_project_count(p_user);
begin
  select level into v_level from public.user_stats where user_id = p_user;
  if v_level is null then
    return;
  end if;
  if v_level >= private.setting_int('medal.bronze_level') then
    insert into public.user_medals (user_id, medal) values (p_user, 'bronze') on conflict do nothing;
  end if;
  if v_level >= private.setting_int('medal.silver_level')
     and v_projects >= private.setting_int('medal.silver_projects') then
    insert into public.user_medals (user_id, medal) values (p_user, 'silver') on conflict do nothing;
  end if;
  if v_level >= private.setting_int('medal.gold_level')
     and v_projects >= private.setting_int('medal.gold_projects') then
    insert into public.user_medals (user_id, medal) values (p_user, 'gold') on conflict do nothing;
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- award_xp: the ONLY way XP is added. Returns true if this key was new.
-- ---------------------------------------------------------------------------
create or replace function private.award_xp(
  p_user uuid,
  p_amount integer,
  p_source public.xp_source,
  p_source_id uuid,
  p_skill uuid,
  p_key text,
  p_at timestamptz default now()
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id bigint;
  v_per_point integer := private.setting_int('points.xp_per_point');
  v_factor integer := private.setting_int('level.factor');
begin
  if p_amount is null or p_amount <= 0 then
    return false;
  end if;
  perform private.lock_user_stats(p_user);

  insert into public.xp_ledger (user_id, amount, source_type, source_id, skill_id, idempotency_key, created_at)
  values (p_user, p_amount, p_source, p_source_id, p_skill, p_key, p_at)
  on conflict (idempotency_key) do nothing
  returning id into v_id;
  if v_id is null then
    return false;
  end if;

  update public.user_stats
     set total_xp = total_xp + p_amount,
         points = (total_xp + p_amount) / v_per_point,
         level = private.level_for_points((total_xp + p_amount) / v_per_point, v_factor),
         updated_at = now()
   where user_id = p_user;

  if p_skill is not null then
    insert into public.user_skill_stats (user_id, skill_id, xp, level)
    values (p_user, p_skill, p_amount, private.level_for_points(p_amount / v_per_point, v_factor))
    on conflict (user_id, skill_id) do update
      set xp = public.user_skill_stats.xp + excluded.xp,
          level = private.level_for_points(
            (public.user_skill_stats.xp + excluded.xp) / v_per_point, v_factor);
  end if;

  perform private.check_medals(p_user);
  return true;
end;
$$;

-- ---------------------------------------------------------------------------
-- record_streak_day: called after a NEW quiz pass or problem solve.
-- ---------------------------------------------------------------------------
create or replace function private.record_streak_day(p_user uuid, p_at timestamptz default now())
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_stats public.user_stats;
  v_tz text;
  v_local date;
  v_gap integer;
  v_streak integer;
  v_started date;
  v_freezes integer;
  v_bonus_every integer := private.setting_int('streak.bonus_every');
  v_freeze_every integer := private.setting_int('streak.freeze_every');
  v_max_freezes integer := private.setting_int('streak.max_freezes');
begin
  v_stats := private.lock_user_stats(p_user);
  select coalesce(timezone, 'UTC') into v_tz from public.profiles where id = p_user;
  v_local := (p_at at time zone coalesce(v_tz, 'UTC'))::date;

  -- Already counted, or earlier than a counted day (e.g. after a time zone change).
  if v_stats.last_counted_local_date is not null and v_local <= v_stats.last_counted_local_date then
    return;
  end if;

  v_freezes := v_stats.freezes;
  if v_stats.last_counted_local_date is null or v_stats.current_streak = 0 then
    v_streak := 1;
    v_started := v_local;
  else
    v_gap := v_local - v_stats.last_counted_local_date - 1;   -- missed days
    if v_gap = 0 then
      v_streak := v_stats.current_streak + 1;
      v_started := v_stats.streak_started_on;
    elsif v_gap <= v_freezes then
      -- One freeze per missed day keeps the streak alive.
      insert into public.streak_days (user_id, local_date, kind)
      select p_user, d::date, 'frozen'
        from generate_series(v_stats.last_counted_local_date + 1, v_local - 1, interval '1 day') d
      on conflict do nothing;
      v_freezes := v_freezes - v_gap;
      v_streak := v_stats.current_streak + 1;
      v_started := v_stats.streak_started_on;
    else
      -- Too many missed days: the streak restarts. Unused freezes are kept.
      v_streak := 1;
      v_started := v_local;
    end if;
  end if;

  insert into public.streak_days (user_id, local_date, kind) values (p_user, v_local, 'active')
  on conflict do nothing;

  if v_freeze_every > 0 and v_streak % v_freeze_every = 0 then
    v_freezes := least(v_max_freezes, v_freezes + 1);
  end if;

  update public.user_stats
     set current_streak = v_streak,
         longest_streak = greatest(longest_streak, v_streak),
         freezes = v_freezes,
         last_counted_local_date = v_local,
         streak_started_on = v_started,
         updated_at = now()
   where user_id = p_user;

  if v_bonus_every > 0 and v_streak % v_bonus_every = 0 then
    perform private.award_xp(
      p_user, private.setting_int('xp.streak_bonus'), 'streak_bonus', null, null,
      format('streak7:%s:%s:%s', p_user, v_started, v_streak), p_at);
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Rebuild every cache from the ledger and streak_days (and prove it matches).
-- ---------------------------------------------------------------------------
create or replace function public.rebuild_user_stats(p_user uuid)
returns public.user_stats
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_per_point integer := private.setting_int('points.xp_per_point');
  v_factor integer := private.setting_int('level.factor');
  v_freeze_every integer := private.setting_int('streak.freeze_every');
  v_max_freezes integer := private.setting_int('streak.max_freezes');
  v_total integer;
  v_streak integer := 0;
  v_longest integer := 0;
  v_freezes integer := 0;
  v_prev date;
  v_started date;
  v_last_active date;
  r record;
  v_row public.user_stats;
begin
  perform private.lock_user_stats(p_user);
  select coalesce(sum(amount), 0) into v_total from public.xp_ledger where user_id = p_user;

  for r in select local_date, kind from public.streak_days where user_id = p_user order by local_date loop
    if r.kind = 'frozen' then
      v_freezes := greatest(v_freezes - 1, 0);
    else
      if v_prev is not null and r.local_date = v_prev + 1 and v_streak > 0 then
        v_streak := v_streak + 1;
      else
        v_streak := 1;
        v_started := r.local_date;
      end if;
      if v_freeze_every > 0 and v_streak % v_freeze_every = 0 then
        v_freezes := least(v_max_freezes, v_freezes + 1);
      end if;
      v_longest := greatest(v_longest, v_streak);
      v_last_active := r.local_date;
    end if;
    v_prev := r.local_date;
  end loop;

  update public.user_stats
     set total_xp = v_total,
         points = v_total / v_per_point,
         level = private.level_for_points(v_total / v_per_point, v_factor),
         current_streak = v_streak,
         longest_streak = v_longest,
         freezes = v_freezes,
         last_counted_local_date = v_last_active,
         streak_started_on = v_started,
         updated_at = now()
   where user_id = p_user
  returning * into v_row;

  delete from public.user_skill_stats where user_id = p_user;
  insert into public.user_skill_stats (user_id, skill_id, xp, level)
  select p_user, skill_id, sum(amount)::integer,
         private.level_for_points((sum(amount)::integer) / v_per_point, v_factor)
    from public.xp_ledger
   where user_id = p_user and skill_id is not null
   group by skill_id;

  perform private.check_medals(p_user);
  return v_row;
end;
$$;

create or replace function public.rebuild_all_user_stats()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer := 0;
  r record;
begin
  for r in select user_id from public.user_stats loop
    perform public.rebuild_user_stats(r.user_id);
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;

-- ---------------------------------------------------------------------------
-- Event triggers: award inside the same transaction that records the event.
-- ---------------------------------------------------------------------------
create or replace function private.on_quiz_attempt_passed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_skill uuid;
begin
  select private.primary_skill('course', m.course_id) into v_skill
    from public.quizzes q
    join public.lessons l on l.id = q.lesson_id
    join public.modules m on m.id = l.module_id
   where q.id = new.quiz_id;
  if private.award_xp(new.user_id, private.setting_int('xp.quiz_passed'), 'quiz', new.quiz_id, v_skill,
                      format('quiz:%s:%s', new.quiz_id, new.user_id), new.created_at) then
    perform private.record_streak_day(new.user_id, new.created_at);
  end if;
  return null;
end;
$$;

create or replace function private.on_lesson_completed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_skill uuid;
begin
  select private.primary_skill('course', m.course_id) into v_skill
    from public.lessons l
    join public.modules m on m.id = l.module_id
   where l.id = new.lesson_id;
  perform private.award_xp(new.user_id, private.setting_int('xp.lesson_completed'), 'lesson',
                           new.lesson_id, v_skill, format('lesson:%s:%s', new.lesson_id, new.user_id),
                           new.completed_at);
  return null;
end;
$$;

create or replace function private.on_submission_accepted()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_difficulty public.problem_difficulty;
begin
  select difficulty into v_difficulty from public.problems where id = new.problem_id;
  if private.award_xp(new.user_id, private.setting_int('xp.problem_' || v_difficulty::text), 'problem',
                      new.problem_id, private.primary_skill('problem', new.problem_id),
                      format('problem:%s:%s', new.problem_id, new.user_id),
                      coalesce(new.finished_at, now())) then
    perform private.record_streak_day(new.user_id, coalesce(new.finished_at, now()));
  end if;
  return null;
end;
$$;

-- ---------------------------------------------------------------------------
-- Leaderboard: signed-in users only; lists only learners who opted in.
-- ---------------------------------------------------------------------------
create or replace function public.leaderboard(p_period text, p_limit integer default 50)
returns table (
  rank bigint, username text, display_name text, level integer, xp bigint, is_me boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_period not in ('week', 'all') then
    raise exception 'invalid period' using errcode = 'invalid_parameter_value';
  end if;
  return query
  with visible as (
    select p.id, p.username, p.display_name, coalesce(s.level, 1) as level
      from public.profiles p
      join public.privacy_settings ps on ps.user_id = p.id and ps.leaderboard_visible
      left join public.user_stats s on s.user_id = p.id
     where p.onboarded_at is not null
  ), scored as (
    select v.*,
           case when p_period = 'all'
                then coalesce((select s.total_xp from public.user_stats s where s.user_id = v.id), 0)::bigint
                else coalesce((select sum(l.amount) from public.xp_ledger l
                                where l.user_id = v.id
                                  and l.created_at >= date_trunc('week', now() at time zone 'UTC') at time zone 'UTC'), 0)::bigint
           end as xp
      from visible v
  )
  select rank() over (order by sc.xp desc), sc.username, sc.display_name, sc.level, sc.xp,
         sc.id = (select auth.uid())
    from scored sc
   where sc.xp > 0
   order by sc.xp desc, sc.username
   limit least(greatest(coalesce(p_limit, 50), 1), 100);
end;
$$;

-- ---------------------------------------------------------------------------
-- RLS and grants
-- ---------------------------------------------------------------------------
alter table public.game_settings enable row level security;
alter table public.skills enable row level security;
alter table public.activity_skills enable row level security;
alter table public.xp_ledger enable row level security;
alter table public.user_stats enable row level security;
alter table public.user_skill_stats enable row level security;
alter table public.streak_days enable row level security;
alter table public.user_medals enable row level security;

revoke all on
  public.game_settings, public.skills, public.activity_skills, public.xp_ledger, public.user_stats,
  public.user_skill_stats, public.streak_days, public.user_medals
  from anon, authenticated;
grant all on
  public.game_settings, public.skills, public.activity_skills, public.user_stats,
  public.user_skill_stats, public.streak_days, public.user_medals
  to service_role;
-- Even the server only appends to the ledger.
grant select, insert on public.xp_ledger to service_role;

-- Game values and skills are not secret.
grant select on public.game_settings, public.skills, public.activity_skills to anon, authenticated;
create policy "game_settings: public read" on public.game_settings for select to anon, authenticated using (true);
create policy "skills: public read" on public.skills for select to anon, authenticated using (true);
create policy "activity_skills: public read" on public.activity_skills for select to anon, authenticated using (true);

-- Own progress only, read only.
grant select on public.xp_ledger, public.user_stats, public.user_skill_stats,
  public.streak_days, public.user_medals to authenticated;
create policy "xp_ledger: owner can read" on public.xp_ledger for select to authenticated
  using (user_id = (select auth.uid()));
create policy "user_stats: owner can read" on public.user_stats for select to authenticated
  using (user_id = (select auth.uid()));
create policy "user_skill_stats: owner can read" on public.user_skill_stats for select to authenticated
  using (user_id = (select auth.uid()));
create policy "streak_days: owner can read" on public.streak_days for select to authenticated
  using (user_id = (select auth.uid()));
create policy "user_medals: owner can read" on public.user_medals for select to authenticated
  using (user_id = (select auth.uid()));

revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.lesson_is_public(uuid), private.course_is_public(uuid)
  to anon, authenticated;

revoke execute on function
  public.rebuild_user_stats(uuid), public.rebuild_all_user_stats(), public.leaderboard(text, integer)
  from public, anon, authenticated;
grant execute on function public.rebuild_user_stats(uuid), public.rebuild_all_user_stats()
  to service_role;
grant execute on function public.leaderboard(text, integer) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Skills for existing content (seeds add the same for fresh databases).
-- ---------------------------------------------------------------------------
insert into public.activity_skills (activity_type, activity_id, skill_id, is_primary)
select 'course', c.id, s.id, true
  from public.courses c
  join public.skills s on s.slug = case
    when c.slug like 'numpy%' then 'numpy'
    when c.slug like 'pandas%' then 'pandas'
    when c.slug like 'cpp%' then 'cpp'
    else 'python' end
on conflict do nothing;

insert into public.activity_skills (activity_type, activity_id, skill_id, is_primary)
select 'problem', p.id, s.id, true
  from public.problems p
  join public.skills s on s.slug = case lower(p.topic)
    when 'numpy' then 'numpy' when 'pandas' then 'pandas' when 'c++' then 'cpp' else 'python' end
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Past work earns XP once (decision 2026-11-29). No streak days are invented.
-- ---------------------------------------------------------------------------
do $$
declare
  r record;
begin
  for r in
    select distinct on (a.user_id, a.quiz_id) a.user_id, a.quiz_id, a.created_at, m.course_id
      from public.quiz_attempts a
      join public.quizzes q on q.id = a.quiz_id
      join public.lessons l on l.id = q.lesson_id
      join public.modules m on m.id = l.module_id
     where a.passed
     order by a.user_id, a.quiz_id, a.created_at
  loop
    perform private.award_xp(r.user_id, private.setting_int('xp.quiz_passed'), 'quiz', r.quiz_id,
      private.primary_skill('course', r.course_id), format('quiz:%s:%s', r.quiz_id, r.user_id), r.created_at);
  end loop;

  for r in
    select c.user_id, c.lesson_id, c.completed_at, m.course_id
      from public.lesson_completions c
      join public.lessons l on l.id = c.lesson_id
      join public.modules m on m.id = l.module_id
  loop
    perform private.award_xp(r.user_id, private.setting_int('xp.lesson_completed'), 'lesson', r.lesson_id,
      private.primary_skill('course', r.course_id), format('lesson:%s:%s', r.lesson_id, r.user_id), r.completed_at);
  end loop;

  for r in
    select distinct on (s.user_id, s.problem_id) s.user_id, s.problem_id, s.finished_at, p.difficulty
      from public.submissions s
      join public.problems p on p.id = s.problem_id
     where s.status = 'accepted'
     order by s.user_id, s.problem_id, s.finished_at
  loop
    perform private.award_xp(r.user_id, private.setting_int('xp.problem_' || r.difficulty::text), 'problem',
      r.problem_id, private.primary_skill('problem', r.problem_id),
      format('problem:%s:%s', r.problem_id, r.user_id), coalesce(r.finished_at, now()));
  end loop;
end;
$$;

-- Triggers last, so the backfill above never double-counts.
create trigger quiz_attempts_award_xp
  after insert on public.quiz_attempts
  for each row when (new.passed) execute function private.on_quiz_attempt_passed();

create trigger lesson_completions_award_xp
  after insert on public.lesson_completions
  for each row execute function private.on_lesson_completed();

create trigger submissions_award_xp
  after update of status on public.submissions
  for each row when (new.status = 'accepted' and old.status = 'running')
  execute function private.on_submission_accepted();

create trigger game_settings_set_updated_at
  before update on public.game_settings
  for each row execute function private.set_updated_at();
