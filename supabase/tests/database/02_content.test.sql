-- pgTAP: content visibility, private answer keys, server-graded quizzes, progress.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(30);

-- Fixtures (own ids, independent of seed.sql) -------------------------------
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000e1', 'learner1@example.test'),
  ('00000000-0000-0000-0000-0000000000e2', 'learner2@example.test');

insert into public.learning_paths (id, slug, title, status) values
  ('a0000000-0000-4000-8000-000000000001', 'test-path', 'Test path', 'published'),
  ('a0000000-0000-4000-8000-000000000002', 'draft-path', 'Draft path', 'draft');
insert into public.courses (id, path_id, slug, title, status) values
  ('b0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'test-course', 'Test course', 'published'),
  ('b0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000002', 'hidden-course', 'Hidden course', 'published');
insert into public.modules (id, course_id, title) values
  ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', 'M1'),
  ('c0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002', 'M2');
insert into public.lessons (id, module_id, slug, title, status) values
  ('d0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000001', 'pub-lesson', 'Published lesson', 'published'),
  ('d0000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000001', 'draft-lesson', 'Draft lesson', 'draft'),
  ('d0000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000002', 'orphan-lesson', 'Published lesson in a draft path', 'published'),
  ('d0000000-0000-4000-8000-000000000004', 'c0000000-0000-4000-8000-000000000001', 'no-quiz-lesson', 'Lesson without quiz', 'published');
insert into public.quizzes (id, lesson_id, pass_percent) values
  ('e0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000001', 70),
  ('e0000000-0000-4000-8000-000000000002', 'd0000000-0000-4000-8000-000000000002', 70);
insert into public.quiz_questions (id, quiz_id, position, prompt, kind, options) values
  ('f0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000001', 1, 'Q1', 'single',
   '[{"id":"a","text":"A"},{"id":"b","text":"B"}]'),
  ('f0000000-0000-4000-8000-000000000002', 'e0000000-0000-4000-8000-000000000001', 2, 'Q2', 'multiple',
   '[{"id":"a","text":"A"},{"id":"b","text":"B"},{"id":"c","text":"C"}]'),
  ('f0000000-0000-4000-8000-000000000003', 'e0000000-0000-4000-8000-000000000002', 1, 'Draft Q', 'single',
   '[{"id":"a","text":"A"},{"id":"b","text":"B"}]');
insert into public.quiz_answer_keys (question_id, correct_option_ids, explanation) values
  ('f0000000-0000-4000-8000-000000000001', '{b}', 'because B'),
  ('f0000000-0000-4000-8000-000000000002', '{a,c}', 'A and C'),
  ('f0000000-0000-4000-8000-000000000003', '{a}', 'draft');

select ok((select published_at is not null from public.lessons where id = 'd0000000-0000-4000-8000-000000000001'),
  'publishing sets published_at');

-- Anonymous visitors -----------------------------------------------------------
set local role anon;
select ok(exists(select 1 from public.lessons where slug = 'pub-lesson'), 'anon can read a published lesson');
select is_empty($$ select 1 from public.lessons where slug = 'draft-lesson' $$, 'anon cannot read a draft lesson');
select is_empty($$ select 1 from public.lessons where slug = 'orphan-lesson' $$,
  'a published lesson inside a draft path stays hidden');
select is_empty($$ select 1 from public.learning_paths where slug = 'draft-path' $$, 'anon cannot read a draft path');
select is_empty($$ select 1 from public.quiz_questions where prompt = 'Draft Q' $$,
  'questions of draft lessons are hidden');
select throws_ok($$ select * from public.quiz_answer_keys $$, '42501', null, 'anon cannot read answer keys');
select throws_ok($$ insert into public.lessons (module_id, slug, title) values
  ('c0000000-0000-4000-8000-000000000001', 'x', 'x') $$, '42501', null, 'anon cannot create lessons');
reset role;

-- A signed-in learner ---------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1","role":"authenticated"}';

select is((select count(*)::int from public.quiz_questions where quiz_id = 'e0000000-0000-4000-8000-000000000001'), 2,
  'learner can read the questions of a published quiz');
select ok((select bool_and(not (q.options::text ilike '%correct%')) from public.quiz_questions q),
  'question options carry no correctness data');
select throws_ok($$ select * from public.quiz_answer_keys $$, '42501', null, 'learner cannot read answer keys');
select throws_ok($$ select correct_option_ids from public.quiz_answer_keys
  where question_id = 'f0000000-0000-4000-8000-000000000001' $$, '42501', null,
  'learner cannot read a single answer key either');
select throws_ok($$ update public.lessons set status = 'published' where slug = 'draft-lesson' $$, '42501', null,
  'learner cannot publish a lesson');
select throws_ok($$ insert into public.lesson_completions (user_id, lesson_id) values
  ('00000000-0000-0000-0000-0000000000e1', 'd0000000-0000-4000-8000-000000000001') $$, '42501', null,
  'learner cannot mark a lesson complete directly');
select throws_ok($$ insert into public.quiz_attempts (user_id, quiz_id, answers, correct_count, total_count, score_percent, passed)
  values ('00000000-0000-0000-0000-0000000000e1', 'e0000000-0000-4000-8000-000000000001', '{}', 2, 2, 100, true) $$,
  '42501', null, 'learner cannot fake a passed quiz attempt');
select throws_ok($$ select public.submit_quiz_attempt('00000000-0000-0000-0000-0000000000e1',
  'e0000000-0000-4000-8000-000000000001', '{}'::jsonb) $$, '42501', null, 'learner cannot call the grader directly');
select throws_ok($$ select public.complete_lesson('00000000-0000-0000-0000-0000000000e1',
  'd0000000-0000-4000-8000-000000000001') $$, '42501', null, 'learner cannot call complete_lesson directly');
reset role;

-- Server-side grading (service_role) ---------------------------------------------
set local role service_role;

select throws_ok($$ select public.complete_lesson('00000000-0000-0000-0000-0000000000e1',
  'd0000000-0000-4000-8000-000000000001') $$, 'P0001', 'quiz_not_passed',
  'a lesson with a quiz cannot be completed before passing it');

select is(
  (select public.submit_quiz_attempt('00000000-0000-0000-0000-0000000000e1', 'e0000000-0000-4000-8000-000000000001',
     '{"f0000000-0000-4000-8000-000000000001":["a"],"f0000000-0000-4000-8000-000000000002":["a","c"]}'::jsonb) -> 'passed'),
  'false'::jsonb, 'one of two right (50%) fails a 70% quiz');
select ok(
  (select not (r ? 'correct_option_ids') from jsonb_array_elements(
     public.submit_quiz_attempt('00000000-0000-0000-0000-0000000000e1', 'e0000000-0000-4000-8000-000000000001',
       '{"f0000000-0000-4000-8000-000000000001":["a"]}'::jsonb) -> 'results') r limit 1),
  'a failed attempt does not reveal the correct answers');
select is(
  (select public.submit_quiz_attempt('00000000-0000-0000-0000-0000000000e1', 'e0000000-0000-4000-8000-000000000001',
     '{"f0000000-0000-4000-8000-000000000002":["a"]}'::jsonb) -> 'correct_count'),
  '0'::jsonb, 'a multiple-choice answer must include every correct option');
select is(
  (select public.submit_quiz_attempt('00000000-0000-0000-0000-0000000000e1', 'e0000000-0000-4000-8000-000000000001',
     '{"f0000000-0000-4000-8000-000000000001":["b","b"],"f0000000-0000-4000-8000-000000000002":["c","a"]}'::jsonb) -> 'passed'),
  'true'::jsonb, 'all correct passes (order and duplicates do not matter)');
select ok(
  (select bool_and(r ? 'correct_option_ids') from jsonb_array_elements(
     public.submit_quiz_attempt('00000000-0000-0000-0000-0000000000e2', 'e0000000-0000-4000-8000-000000000001',
       '{"f0000000-0000-4000-8000-000000000001":["b"],"f0000000-0000-4000-8000-000000000002":["a","c"]}'::jsonb) -> 'results') r),
  'a passed attempt includes answers and explanations');
select throws_ok($$ select public.submit_quiz_attempt('00000000-0000-0000-0000-0000000000e1',
  'e0000000-0000-4000-8000-000000000002', '{}'::jsonb) $$, 'P0002', null, 'quizzes of draft lessons cannot be submitted');

select lives_ok($$ select public.complete_lesson('00000000-0000-0000-0000-0000000000e1',
  'd0000000-0000-4000-8000-000000000001') $$, 'after passing, the lesson can be completed');
select lives_ok($$ select public.complete_lesson('00000000-0000-0000-0000-0000000000e1',
  'd0000000-0000-4000-8000-000000000001') $$, 'completing twice is harmless');
select lives_ok($$ select public.complete_lesson('00000000-0000-0000-0000-0000000000e2',
  'd0000000-0000-4000-8000-000000000004') $$, 'a lesson without a quiz can be completed directly');
select throws_ok($$ select public.complete_lesson('00000000-0000-0000-0000-0000000000e1',
  'd0000000-0000-4000-8000-000000000002') $$, 'P0002', null, 'a draft lesson cannot be completed');
reset role;

-- Learners see only their own progress ------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e2","role":"authenticated"}';
select is((select count(*)::int from public.quiz_attempts), 1, 'learner 2 sees only their own attempt');
select is((select count(*)::int from public.lesson_completions), 1, 'learner 2 sees only their own completion');
reset role;

select * from finish();
rollback;
