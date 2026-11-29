-- pgTAP: problems, private hidden tests and solutions, server-only submissions.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(29);

-- Fixtures ----------------------------------------------------------------------
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000f1', 'coder1@example.test'),
  ('00000000-0000-0000-0000-0000000000f2', 'coder2@example.test');

insert into public.problems (id, slug, title, function_name, status) values
  ('a1000000-0000-4000-8000-000000000001', 'pub-problem', 'Published problem', 'solve', 'published'),
  ('a1000000-0000-4000-8000-000000000002', 'draft-problem', 'Draft problem', 'solve', 'draft');
insert into public.problem_sample_tests (problem_id, position, args, expected) values
  ('a1000000-0000-4000-8000-000000000001', 1, '[1]', '2'),
  ('a1000000-0000-4000-8000-000000000002', 1, '[5]', '6');
insert into public.problem_hidden_tests (problem_id, position, args, expected) values
  ('a1000000-0000-4000-8000-000000000001', 1, '[41]', '42');
insert into public.problem_grading (problem_id, reference_solution) values
  ('a1000000-0000-4000-8000-000000000001', 'def solve(x): return x + 1');
insert into public.submissions (id, user_id, problem_id, code, status, passed, total, finished_at) values
  ('b1000000-0000-4000-8000-000000000002', '00000000-0000-0000-0000-0000000000f2',
   'a1000000-0000-4000-8000-000000000001', 'def solve(x): return 0', 'wrong_answer', 0, 2, now());

select ok((select published_at is not null from public.problems where slug = 'pub-problem'),
  'publishing a problem sets published_at');
select throws_ok($$ insert into public.problems (slug, title, function_name) values ('bad', 'Bad', 'import os') $$,
  '23514', null, 'function names must be plain identifiers');

-- Anonymous visitors ----------------------------------------------------------------
set local role anon;
select ok(exists(select 1 from public.problems where slug = 'pub-problem'), 'anon can read a published problem');
select is_empty($$ select 1 from public.problems where slug = 'draft-problem' $$, 'anon cannot read a draft problem');
select is((select count(*)::int from public.problem_sample_tests
  where problem_id = 'a1000000-0000-4000-8000-000000000001'), 1, 'anon sees the sample tests of a published problem');
select is_empty($$ select 1 from public.problem_sample_tests
  where problem_id = 'a1000000-0000-4000-8000-000000000002' $$, 'anon cannot see sample tests of a draft problem');
select throws_ok($$ select * from public.problem_hidden_tests $$, '42501', null, 'anon cannot read hidden tests');
select throws_ok($$ select * from public.problem_grading $$, '42501', null, 'anon cannot read reference solutions');
select throws_ok($$ select * from public.submissions $$, '42501', null, 'anon cannot read submissions');
reset role;

-- A signed-in learner -----------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f1","role":"authenticated"}';

select throws_ok($$ select * from public.problem_hidden_tests $$, '42501', null, 'learner cannot read hidden tests');
select throws_ok($$ select expected from public.problem_hidden_tests limit 1 $$, '42501', null,
  'learner cannot read hidden expected outputs');
select throws_ok($$ select reference_solution from public.problem_grading $$, '42501', null,
  'learner cannot read reference solutions');
select throws_ok($$ insert into public.problem_hidden_tests (problem_id, position, args, expected)
  values ('a1000000-0000-4000-8000-000000000001', 9, '[1]', '1') $$, '42501', null, 'learner cannot add hidden tests');
select is_empty($$ select 1 from public.submissions $$, 'learner cannot see another learner''s submissions');
select throws_ok($$ insert into public.submissions (user_id, problem_id, code, status, passed, total)
  values ('00000000-0000-0000-0000-0000000000f1', 'a1000000-0000-4000-8000-000000000001', 'x', 'accepted', 2, 2) $$,
  '42501', null, 'learner cannot insert a fake accepted submission');
select throws_ok($$ update public.submissions set status = 'accepted' $$, '42501', null,
  'learner cannot change a submission''s result');
select throws_ok($$ update public.problems set status = 'published' where slug = 'draft-problem' $$, '42501', null,
  'learner cannot publish a problem');
select throws_ok($$ select public.start_submission('00000000-0000-0000-0000-0000000000f1',
  'a1000000-0000-4000-8000-000000000001', 'x') $$, '42501', null, 'learner cannot open a submission directly');
select throws_ok($$ select public.finish_submission('b1000000-0000-4000-8000-000000000002', 'accepted', 2, 2, '[]', 1) $$,
  '42501', null, 'learner cannot finish (grade) a submission directly');
reset role;

-- Server-side (service_role) ---------------------------------------------------------------
set local role service_role;
select throws_ok($$ select public.start_submission('00000000-0000-0000-0000-0000000000f1',
  'a1000000-0000-4000-8000-000000000002', 'x') $$, 'P0002', 'problem_not_found', 'draft problems cannot be submitted');

create temp table t_sub on commit drop as
  select public.start_submission('00000000-0000-0000-0000-0000000000f1',
    'a1000000-0000-4000-8000-000000000001', 'def solve(x): return x + 1') as id;
select is((select status::text from public.submissions where id = (select id from t_sub)), 'running',
  'a new submission starts as running');
select throws_ok($$ select public.start_submission('00000000-0000-0000-0000-0000000000f1',
  'a1000000-0000-4000-8000-000000000001', 'again') $$, 'P0001', 'submission_in_progress',
  'one submission at a time per learner');
select lives_ok($$ select public.start_submission('00000000-0000-0000-0000-0000000000f2',
  'a1000000-0000-4000-8000-000000000001', 'other learner') $$, 'another learner is not blocked');
select throws_ok($$ select public.finish_submission((select id from t_sub), 'running', 0, 0, '[]', 0) $$,
  'P0001', 'invalid_final_status', 'a submission cannot be finished as running');
select lives_ok($$ select public.finish_submission((select id from t_sub), 'accepted', 2, 2, '[]', 12) $$,
  'the server can record the verdict');
select throws_ok($$ select public.finish_submission((select id from t_sub), 'wrong_answer', 0, 2, '[]', 12) $$,
  'P0002', 'submission_not_running', 'a verdict cannot be recorded twice');
select throws_ok($$ update public.submissions set status = 'wrong_answer' where id = (select id from t_sub) $$,
  'P0001', 'submission_already_finished', 'finished submissions are never edited');
reset role;

-- Own history ---------------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f1","role":"authenticated"}';
select is((select count(*)::int from public.submissions), 1, 'learner 1 sees exactly their own submission');
select is((select status::text from public.submissions), 'accepted', 'and its verdict');
reset role;

select * from finish();
rollback;
