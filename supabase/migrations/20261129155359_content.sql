-- Phase 1, milestones 2–3: learning content, quizzes graded on the server, progress.
--
-- Access model:
--   * Anyone can READ published content whose parents are published.
--   * Drafts are read only by trusted server code (admin pages, after requireAdmin()).
--   * Correct answers live in quiz_answer_keys, which no browser role can read.
--   * Learners never write progress directly: submit_quiz_attempt() and
--     complete_lesson() (service_role only) check the rules and write it.

create type public.content_status as enum ('draft', 'published');
create type public.question_kind as enum ('single', 'multiple');

-- ---------------------------------------------------------------------------
-- Structure: path > course > module > lesson
-- ---------------------------------------------------------------------------
create table public.learning_paths (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 60),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  summary text not null default '' check (char_length(summary) <= 500),
  position integer not null default 0,
  status public.content_status not null default 'draft',
  is_sample boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  path_id uuid not null references public.learning_paths (id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 60),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  summary text not null default '' check (char_length(summary) <= 500),
  position integer not null default 0,
  status public.content_status not null default 'draft',
  is_sample boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index courses_path_idx on public.courses (path_id, position);

create table public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index modules_course_idx on public.modules (course_id, position);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  summary text not null default '' check (char_length(summary) <= 300),
  body_md text not null default '' check (char_length(body_md) <= 50000),
  estimated_minutes smallint not null default 10 check (estimated_minutes between 1 and 240),
  position integer not null default 0,
  status public.content_status not null default 'draft',
  is_sample boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index lessons_module_idx on public.lessons (module_id, position);

-- ---------------------------------------------------------------------------
-- Quizzes (one per lesson). Questions are public once the lesson is; the
-- correct answers are not.
-- ---------------------------------------------------------------------------
create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null unique references public.lessons (id) on delete cascade,
  pass_percent smallint not null default 70 check (pass_percent between 1 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  position integer not null default 0,
  prompt text not null check (char_length(btrim(prompt)) between 1 and 1000),
  kind public.question_kind not null default 'single',
  -- [{"id":"a","text":"..."}, ...] — never contains correctness.
  options jsonb not null check (
    jsonb_typeof(options) = 'array' and jsonb_array_length(options) between 2 and 8
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index quiz_questions_quiz_idx on public.quiz_questions (quiz_id, position);

create table public.quiz_answer_keys (
  question_id uuid primary key references public.quiz_questions (id) on delete cascade,
  correct_option_ids text[] not null check (cardinality(correct_option_ids) >= 1),
  explanation text not null default '' check (char_length(explanation) <= 2000),
  updated_at timestamptz not null default now()
);

comment on table public.quiz_answer_keys is
  'PRIVATE. Correct answers. No browser role has any privilege on this table.';

-- ---------------------------------------------------------------------------
-- Progress (written only by server functions below)
-- ---------------------------------------------------------------------------
create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  answers jsonb not null,
  correct_count integer not null check (correct_count >= 0),
  total_count integer not null check (total_count >= 0),
  score_percent smallint not null check (score_percent between 0 and 100),
  passed boolean not null,
  created_at timestamptz not null default now()
);
create index quiz_attempts_user_quiz_idx on public.quiz_attempts (user_id, quiz_id, created_at desc);

create table public.lesson_completions (
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
create index lesson_completions_lesson_idx on public.lesson_completions (lesson_id);

-- Attempts are history: never edited.
create trigger quiz_attempts_append_only
  before update on public.quiz_attempts
  for each row execute function private.reject_modification();

-- ---------------------------------------------------------------------------
-- updated_at / published_at bookkeeping
-- ---------------------------------------------------------------------------
create or replace function private.set_published_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    new.published_at := now();
  end if;
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['learning_paths', 'courses', 'modules', 'lessons', 'quizzes', 'quiz_questions', 'quiz_answer_keys'] loop
    execute format(
      'create trigger %1$s_set_updated_at before update on public.%1$s for each row execute function private.set_updated_at()', t);
  end loop;
  foreach t in array array['learning_paths', 'courses', 'lessons'] loop
    execute format(
      'create trigger %1$s_set_published_at before insert or update of status on public.%1$s for each row execute function private.set_published_at()', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Visibility: a lesson is public when it AND its course AND its path are published.
-- ---------------------------------------------------------------------------
create or replace function private.lesson_is_public(p_lesson uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
      from public.lessons l
      join public.modules m on m.id = l.module_id
      join public.courses c on c.id = m.course_id
      join public.learning_paths p on p.id = c.path_id
     where l.id = p_lesson
       and l.status = 'published' and c.status = 'published' and p.status = 'published'
  );
$$;

create or replace function private.course_is_public(p_course uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.courses c join public.learning_paths p on p.id = c.path_id
     where c.id = p_course and c.status = 'published' and p.status = 'published'
  );
$$;

-- ---------------------------------------------------------------------------
-- RLS and grants
-- ---------------------------------------------------------------------------
alter table public.learning_paths enable row level security;
alter table public.courses enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_answer_keys enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.lesson_completions enable row level security;

revoke all on
  public.learning_paths, public.courses, public.modules, public.lessons, public.quizzes,
  public.quiz_questions, public.quiz_answer_keys, public.quiz_attempts, public.lesson_completions
  from anon, authenticated;
grant all on
  public.learning_paths, public.courses, public.modules, public.lessons, public.quizzes,
  public.quiz_questions, public.quiz_answer_keys, public.quiz_attempts, public.lesson_completions
  to service_role;

-- Public catalogue (read only).
grant select on public.learning_paths, public.courses, public.modules, public.lessons,
  public.quizzes, public.quiz_questions to anon, authenticated;

create policy "learning_paths: published are public"
  on public.learning_paths for select to anon, authenticated
  using (status = 'published');

create policy "courses: published are public"
  on public.courses for select to anon, authenticated
  using ((select private.course_is_public(id)));

create policy "modules: of public courses are public"
  on public.modules for select to anon, authenticated
  using ((select private.course_is_public(course_id)));

create policy "lessons: published are public"
  on public.lessons for select to anon, authenticated
  using ((select private.lesson_is_public(id)));

create policy "quizzes: of public lessons are public"
  on public.quizzes for select to anon, authenticated
  using ((select private.lesson_is_public(lesson_id)));

create policy "quiz_questions: of public lessons are public"
  on public.quiz_questions for select to anon, authenticated
  using (exists (
    select 1 from public.quizzes q
     where q.id = quiz_id and (select private.lesson_is_public(q.lesson_id))
  ));

-- quiz_answer_keys: no grants, no policies. Server only.

-- Own progress (read only).
grant select on public.quiz_attempts, public.lesson_completions to authenticated;

create policy "quiz_attempts: owner can read"
  on public.quiz_attempts for select to authenticated
  using (user_id = (select auth.uid()));

create policy "lesson_completions: owner can read"
  on public.lesson_completions for select to authenticated
  using (user_id = (select auth.uid()));

-- The helper functions run inside policies, so signed-in and anonymous
-- readers need EXECUTE on them (they reveal only published/draft state).
grant usage on schema private to anon, authenticated;
revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.lesson_is_public(uuid), private.course_is_public(uuid)
  to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Server-only: grade a quiz attempt. Correct answers never leave the database
-- before this point. Returns per-question correctness; the correct options and
-- explanations are returned only when the attempt passed.
-- ---------------------------------------------------------------------------
create or replace function public.submit_quiz_attempt(
  p_user uuid,
  p_quiz uuid,
  p_answers jsonb   -- {"<question_id>": ["a","c"], ...}
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_lesson uuid;
  v_pass smallint;
  v_total integer := 0;
  v_correct integer := 0;
  v_score smallint;
  v_passed boolean;
  v_results jsonb := '[]'::jsonb;
  r record;
  v_given text[];
  v_ok boolean;
begin
  select q.lesson_id, q.pass_percent into v_lesson, v_pass from public.quizzes q where q.id = p_quiz;
  if v_lesson is null or not private.lesson_is_public(v_lesson) then
    raise exception 'quiz not available' using errcode = 'no_data_found';
  end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'object' then
    raise exception 'invalid answers' using errcode = 'invalid_parameter_value';
  end if;

  for r in
    select qq.id, k.correct_option_ids, k.explanation
      from public.quiz_questions qq
      join public.quiz_answer_keys k on k.question_id = qq.id
     where qq.quiz_id = p_quiz
     order by qq.position, qq.id
  loop
    v_total := v_total + 1;
    v_given := coalesce(
      (select array_agg(distinct x order by x)
         from jsonb_array_elements_text(
           case when jsonb_typeof(p_answers -> r.id::text) = 'array' then p_answers -> r.id::text else '[]'::jsonb end
         ) as x),
      '{}'::text[]);
    v_ok := v_given = (select array_agg(distinct x order by x) from unnest(r.correct_option_ids) as x);
    if v_ok then v_correct := v_correct + 1; end if;
    v_results := v_results || jsonb_build_object(
      'question_id', r.id, 'correct', v_ok,
      'correct_option_ids', to_jsonb(r.correct_option_ids), 'explanation', r.explanation);
  end loop;

  if v_total = 0 then
    raise exception 'quiz has no questions' using errcode = 'no_data_found';
  end if;

  v_score := floor(100.0 * v_correct / v_total);
  v_passed := v_score >= v_pass;

  insert into public.quiz_attempts (user_id, quiz_id, answers, correct_count, total_count, score_percent, passed)
  values (p_user, p_quiz, p_answers, v_correct, v_total, v_score, v_passed);

  if not v_passed then
    -- Hide the answers: only say which questions were right.
    v_results := (select coalesce(jsonb_agg(jsonb_build_object(
                    'question_id', e -> 'question_id', 'correct', e -> 'correct')), '[]'::jsonb)
                    from jsonb_array_elements(v_results) e);
  end if;

  return jsonb_build_object(
    'passed', v_passed, 'score_percent', v_score, 'pass_percent', v_pass,
    'correct_count', v_correct, 'total_count', v_total, 'results', v_results);
end;
$$;

-- Server-only: mark a lesson complete. Requires the lesson to be public and,
-- if it has a quiz, a passed attempt. Idempotent.
create or replace function public.complete_lesson(p_user uuid, p_lesson uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_quiz uuid;
begin
  if not private.lesson_is_public(p_lesson) then
    raise exception 'lesson not available' using errcode = 'no_data_found';
  end if;
  select id into v_quiz from public.quizzes where lesson_id = p_lesson;
  if v_quiz is not null and not exists (
    select 1 from public.quiz_attempts where user_id = p_user and quiz_id = v_quiz and passed
  ) then
    raise exception 'quiz_not_passed' using errcode = 'P0001';
  end if;
  insert into public.lesson_completions (user_id, lesson_id) values (p_user, p_lesson)
  on conflict do nothing;
  return true;
end;
$$;

revoke execute on function
  public.submit_quiz_attempt(uuid, uuid, jsonb),
  public.complete_lesson(uuid, uuid)
  from public, anon, authenticated;
grant execute on function
  public.submit_quiz_attempt(uuid, uuid, jsonb),
  public.complete_lesson(uuid, uuid)
  to service_role;
