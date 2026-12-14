-- pgTAP: the Data Science career track skills exist, in order after the first
-- four, are readable by everyone like the other skills, and cannot be changed
-- by signed-in users.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(7);

select results_eq(
  $$select slug from public.skills where position between 5 and 8 order by position$$,
  $$values ('statistics'::text), ('sql'), ('data-visualization'), ('machine-learning')$$,
  'the four career-track skills follow python, numpy, pandas and cpp'
);
select is((select name from public.skills where slug = 'data-visualization'), 'Data visualization', 'skills have readable names');
select is((select count(*)::int from public.skills where slug in ('python', 'numpy', 'pandas', 'cpp')), 4, 'the original skills are untouched');
select is((select count(distinct position)::int from public.skills), (select count(*)::int from public.skills), 'no two skills share a position');

set local role anon;
select is((select count(*)::int from public.skills where slug = 'machine-learning'), 1, 'anyone can read the new skills');
reset role;

insert into auth.users (id, email) values ('00000000-0000-0000-0000-000000000c16', 'c16@example.test');
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-000000000c16", "role": "authenticated"}';
select throws_ok(
  $$insert into public.skills (slug, name, position) values ('hacking', 'Hacking', 99)$$,
  '42501', null, 'signed-in users cannot add skills'
);
select throws_ok(
  $$update public.skills set name = 'Changed' where slug = 'sql'$$,
  '42501', null, 'signed-in users cannot rename skills'
);
reset role;

select * from finish();
rollback;
