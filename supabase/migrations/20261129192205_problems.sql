-- Phase 1, milestone 4: coding problems, server-graded submissions, history.
--
-- Access model:
--   * Anyone can READ published problems and their SAMPLE tests (shown on the page).
--   * Hidden tests, comparison settings and reference solutions have no grants:
--     only trusted server code (service_role) can read them.
--   * Learners read only their own submissions. They never write them:
--     start_submission() and finish_submission() (service_role only) do.
--   * Pass/fail is decided by the server, which compares the sandbox's return
--     values with expected outputs that never enter the sandbox.

create type public.problem_difficulty as enum ('easy', 'medium', 'hard');
create type public.submission_status as enum (
  'running', 'accepted', 'wrong_answer', 'runtime_error', 'time_limit', 'output_limit', 'internal_error'
);

create table public.problems (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  summary text not null default '' check (char_length(summary) <= 300),
  topic text not null default 'Python' check (char_length(btrim(topic)) between 1 and 40),
  difficulty public.problem_difficulty not null default 'easy',
  statement_md text not null default '' check (char_length(statement_md) <= 20000),
  function_name text not null check (function_name ~ '^[a-z_][a-z0-9_]{0,59}$'),
  starter_code text not null default '' check (char_length(starter_code) <= 10000),
  time_limit_ms integer not null default 2000 check (time_limit_ms between 100 and 10000),
  memory_mb integer not null default 256 check (memory_mb between 64 and 1024),
  position integer not null default 0,
  status public.content_status not null default 'draft',
  is_sample boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index problems_status_position_idx on public.problems (status, position);

-- Shown on the problem page and used by Run in the browser.
create table public.problem_sample_tests (
  id uuid primary key default gen_random_uuid(),
  problem_id uuid not null references public.problems (id) on delete cascade,
  position integer not null,
  args jsonb not null check (jsonb_typeof(args) = 'array' and pg_column_size(args) <= 65536),
  expected jsonb not null check (pg_column_size(expected) <= 65536),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (problem_id, position)
);

-- Never shown. Server only.
create table public.problem_hidden_tests (
  id uuid primary key default gen_random_uuid(),
  problem_id uuid not null references public.problems (id) on delete cascade,
  position integer not null,
  args jsonb not null check (jsonb_typeof(args) = 'array' and pg_column_size(args) <= 262144),
  expected jsonb not null check (pg_column_size(expected) <= 262144),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (problem_id, position)
);

-- Comparison settings and the reference solution. Server only.
create table public.problem_grading (
  problem_id uuid primary key references public.problems (id) on delete cascade,
  compare jsonb not null default '{}'::jsonb check (jsonb_typeof(compare) = 'object'),
  reference_solution text not null default '' check (char_length(reference_solution) <= 20000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One row per Submit. results holds only what the learner may see:
-- sample tests in full, hidden tests as pass/fail with a status word.
create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  problem_id uuid not null references public.problems (id) on delete cascade,
  code text not null check (char_length(code) between 1 and 20000),
  status public.submission_status not null default 'running',
  passed integer check (passed >= 0),
  total integer check (total >= 0),
  results jsonb not null default '[]'::jsonb check (jsonb_typeof(results) = 'array' and pg_column_size(results) <= 131072),
  runtime_ms integer check (runtime_ms >= 0),
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create index submissions_user_problem_idx on public.submissions (user_id, problem_id, created_at desc);
create index submissions_problem_idx on public.submissions (problem_id);

-- Finished submissions are history: never edited again.
create or replace function private.protect_finished_submission()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status <> 'running' then
    raise exception 'submission_already_finished' using errcode = 'P0001';
  end if;
  if new.user_id <> old.user_id or new.problem_id <> old.problem_id or new.code <> old.code
     or new.created_at <> old.created_at then
    raise exception 'submission_fields_are_fixed' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger submissions_protect_finished
  before update on public.submissions
  for each row execute function private.protect_finished_submission();

do $$
declare t text;
begin
  foreach t in array array['problems', 'problem_sample_tests', 'problem_hidden_tests', 'problem_grading'] loop
    execute format(
      'create trigger %1$s_set_updated_at before update on public.%1$s for each row execute function private.set_updated_at()', t);
  end loop;
end;
$$;

create trigger problems_set_published_at
  before insert or update of status on public.problems
  for each row execute function private.set_published_at();

-- ---------------------------------------------------------------------------
-- RLS and grants
-- ---------------------------------------------------------------------------
alter table public.problems enable row level security;
alter table public.problem_sample_tests enable row level security;
alter table public.problem_hidden_tests enable row level security;
alter table public.problem_grading enable row level security;
alter table public.submissions enable row level security;

revoke all on
  public.problems, public.problem_sample_tests, public.problem_hidden_tests,
  public.problem_grading, public.submissions
  from anon, authenticated;
grant all on
  public.problems, public.problem_sample_tests, public.problem_hidden_tests,
  public.problem_grading, public.submissions
  to service_role;

grant select on public.problems, public.problem_sample_tests to anon, authenticated;

create policy "problems: published are public"
  on public.problems for select to anon, authenticated
  using (status = 'published');

create policy "problem_sample_tests: of published problems are public"
  on public.problem_sample_tests for select to anon, authenticated
  using (exists (
    select 1 from public.problems p where p.id = problem_id and p.status = 'published'
  ));

-- problem_hidden_tests, problem_grading: no grants, no policies. Server only.

grant select on public.submissions to authenticated;

create policy "submissions: owner can read"
  on public.submissions for select to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Server-only: open and close a submission.
-- ---------------------------------------------------------------------------
create or replace function public.start_submission(p_user uuid, p_problem uuid, p_code text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not exists (select 1 from public.problems where id = p_problem and status = 'published') then
    raise exception 'problem_not_found' using errcode = 'P0002';
  end if;
  -- One submission at a time per learner (a stuck one stops blocking after 2 minutes).
  if exists (
    select 1 from public.submissions
     where user_id = p_user and status = 'running' and created_at > now() - interval '2 minutes'
  ) then
    raise exception 'submission_in_progress' using errcode = 'P0001';
  end if;
  insert into public.submissions (user_id, problem_id, code)
  values (p_user, p_problem, p_code)
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.finish_submission(
  p_submission uuid,
  p_status public.submission_status,
  p_passed integer,
  p_total integer,
  p_results jsonb,
  p_runtime_ms integer
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_status = 'running' then
    raise exception 'invalid_final_status' using errcode = 'P0001';
  end if;
  update public.submissions
     set status = p_status,
         passed = p_passed,
         total = p_total,
         results = coalesce(p_results, '[]'::jsonb),
         runtime_ms = p_runtime_ms,
         finished_at = now()
   where id = p_submission and status = 'running';
  if not found then
    raise exception 'submission_not_running' using errcode = 'P0002';
  end if;
end;
$$;

revoke execute on function
  public.start_submission(uuid, uuid, text),
  public.finish_submission(uuid, public.submission_status, integer, integer, jsonb, integer),
  private.protect_finished_submission()
  from public, anon, authenticated;
grant execute on function
  public.start_submission(uuid, uuid, text),
  public.finish_submission(uuid, public.submission_status, integer, integer, jsonb, integer)
  to service_role;
