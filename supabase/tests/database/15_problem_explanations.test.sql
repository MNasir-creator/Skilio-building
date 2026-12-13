-- pgTAP: problem explanations unlock only for learners who passed the problem.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(14);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000015a1', 'solver@example.test'),
  ('00000000-0000-0000-0000-0000000015a2', 'trier@example.test'),
  ('00000000-0000-0000-0000-0000000015a3', 'newcomer@example.test');

insert into public.problems (id, slug, title, function_name, status) values
  ('a1500000-0000-4000-8000-000000000001', 'expl-pub', 'Published', 'solve', 'published'),
  ('a1500000-0000-4000-8000-000000000002', 'expl-other', 'Other', 'solve', 'published'),
  ('a1500000-0000-4000-8000-000000000003', 'expl-draft', 'Draft', 'solve', 'draft');
insert into public.problem_explanations (problem_id, explanation_md) values
  ('a1500000-0000-4000-8000-000000000001', 'Use a set.'),
  ('a1500000-0000-4000-8000-000000000002', 'Sort first.'),
  ('a1500000-0000-4000-8000-000000000003', 'Draft idea.');

-- solver: accepted on expl-pub and (before it was unpublished) on expl-draft.
-- trier: only a wrong answer and a running submission on expl-pub.
insert into public.submissions (user_id, problem_id, code, status, passed, total, finished_at) values
  ('00000000-0000-0000-0000-0000000015a1', 'a1500000-0000-4000-8000-000000000001', 'x', 'accepted', 2, 2, now()),
  ('00000000-0000-0000-0000-0000000015a1', 'a1500000-0000-4000-8000-000000000003', 'x', 'accepted', 2, 2, now()),
  ('00000000-0000-0000-0000-0000000015a2', 'a1500000-0000-4000-8000-000000000001', 'x', 'wrong_answer', 1, 2, now());
insert into public.submissions (user_id, problem_id, code) values
  ('00000000-0000-0000-0000-0000000015a2', 'a1500000-0000-4000-8000-000000000001', 'x');

select has_table('public', 'problem_explanations', 'problem_explanations exists');
select ok((select relrowsecurity from pg_class where oid = 'public.problem_explanations'::regclass),
  'RLS is on');
select throws_ok($$ insert into public.problem_explanations (problem_id, explanation_md)
  values ('a1500000-0000-4000-8000-000000000002', '   ') $$, '23514', null, 'blank explanations are refused');

-- Anonymous visitors.
set local role anon;
select throws_ok($$ select * from public.problem_explanations $$, '42501', null,
  'anon cannot read explanations');
reset role;

-- The solver.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000015a1", "role": "authenticated"}';
select is((select explanation_md from public.problem_explanations
  where problem_id = 'a1500000-0000-4000-8000-000000000001'), 'Use a set.',
  'a learner who passed reads the explanation');
select is_empty($$ select 1 from public.problem_explanations
  where problem_id = 'a1500000-0000-4000-8000-000000000002' $$,
  'but not the explanation of a problem they did not pass');
select is_empty($$ select 1 from public.problem_explanations
  where problem_id = 'a1500000-0000-4000-8000-000000000003' $$,
  'nor of a problem that is not published');
select throws_ok($$ insert into public.problem_explanations (problem_id, explanation_md)
  values ('a1500000-0000-4000-8000-000000000002', 'mine') $$, '42501', null,
  'learners cannot write explanations');
select throws_ok($$ update public.problem_explanations set explanation_md = 'changed' $$, '42501', null,
  'learners cannot change explanations');
select throws_ok($$ delete from public.problem_explanations $$, '42501', null,
  'learners cannot delete explanations');
reset role;

-- A learner with only wrong or unfinished attempts.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000015a2", "role": "authenticated"}';
select is_empty($$ select 1 from public.problem_explanations $$,
  'wrong answers and running submissions do not unlock anything');
reset role;

-- A newcomer cannot unlock it by inserting an accepted submission themselves.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000015a3", "role": "authenticated"}';
select throws_ok($$ insert into public.submissions (user_id, problem_id, code, status)
  values ('00000000-0000-0000-0000-0000000015a3', 'a1500000-0000-4000-8000-000000000002', 'x', 'accepted') $$,
  '42501', null, 'learners cannot fake an accepted submission');
select is_empty($$ select 1 from public.problem_explanations $$, 'so the newcomer sees none');
reset role;

-- Server code reads everything.
set local role service_role;
select is(
  (select count(*)::int from public.problem_explanations where problem_id::text like 'a1500000-%'),
  3, 'service_role reads all explanations');
reset role;

select * from finish();
rollback;
