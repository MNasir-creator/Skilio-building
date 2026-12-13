-- pgTAP: Hire portal matches. search_talent(p_skills) lists people with ANY of
-- the skills in one query (so paging is exact), best matches first, and keeps
-- every privacy rule: switched-off portfolios and minors never appear, and only
-- clients and admins can search.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(11);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000a10', 'hirer@example.test'),   -- client
  ('00000000-0000-0000-0000-000000000a11', 'both@example.test'),    -- python 3 and pandas 3
  ('00000000-0000-0000-0000-000000000a12', 'pyone@example.test'),   -- python 1
  ('00000000-0000-0000-0000-000000000a13', 'cppfan@example.test'),  -- cpp 5
  ('00000000-0000-0000-0000-000000000a14', 'hidden@example.test'),  -- pandas 4, portfolio off
  ('00000000-0000-0000-0000-000000000a15', 'teen@example.test');    -- 16, pandas 4
insert into public.profile_private (user_id, date_of_birth)
  select id, case when email = 'teen@example.test' then (current_date - interval '16 years')::date else '1990-01-01' end
    from auth.users where id::text like '00000000-0000-0000-0000-000000000a1_'
  on conflict (user_id) do update set date_of_birth = excluded.date_of_birth;
update public.profiles set onboarded_at = now(), username = split_part((select email from auth.users u where u.id = profiles.id), '@', 1)
 where id::text like '00000000-0000-0000-0000-000000000a1_';
update public.profiles set account_type = 'client' where id = '00000000-0000-0000-0000-000000000a10';

insert into public.portfolios (user_id, is_public, headline) values
  ('00000000-0000-0000-0000-000000000a11', true, 'Data person'),
  ('00000000-0000-0000-0000-000000000a12', true, 'Python beginner'),
  ('00000000-0000-0000-0000-000000000a13', true, 'Systems'),
  ('00000000-0000-0000-0000-000000000a14', false, 'Private'),
  ('00000000-0000-0000-0000-000000000a15', false, 'Young');
insert into public.user_skill_stats (user_id, skill_id, xp, level)
  select u, (select id from public.skills where slug = s), 100, l
    from (values ('00000000-0000-0000-0000-000000000a11'::uuid, 'python', 3), ('00000000-0000-0000-0000-000000000a11'::uuid, 'pandas', 3),
                 ('00000000-0000-0000-0000-000000000a12'::uuid, 'python', 1), ('00000000-0000-0000-0000-000000000a13'::uuid, 'cpp', 5),
                 ('00000000-0000-0000-0000-000000000a14'::uuid, 'pandas', 4), ('00000000-0000-0000-0000-000000000a15'::uuid, 'pandas', 4)) v(u, s, l);
-- Even if a minor's switch were forced on, they are never listed.
alter table public.portfolios disable trigger portfolios_guard;
update public.portfolios set is_public = true where user_id = '00000000-0000-0000-0000-000000000a15';
alter table public.portfolios enable trigger portfolios_guard;

set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select throws_ok($$ select * from public.search_talent(p_skills => array['python']) $$, '42501', null,
  'signed-out visitors cannot search by skills');
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000a11","role":"authenticated"}';
select throws_ok($$ select * from public.search_talent(p_skills => array['python']) $$, '42501', 'clients_only',
  'learners cannot search by skills');

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000a10","role":"authenticated"}';
select is((select array_agg(username) from public.search_talent(p_skills => array['python', 'pandas'])),
  array['both', 'pyone'], 'anyone with one of the skills is listed, best match first');
select is((select array_agg(username) from public.search_talent(p_skills => array['pandas', 'cpp'])),
  array['both', 'cppfan'], 'skills from different people are all found in one search');
select is((select array_agg(username) from public.search_talent(p_skills => array['python', 'pandas'], p_min_level => 2)),
  array['both'], 'the minimum level applies to the matching skill');
select is((select array_agg(username) from public.search_talent(p_skills => array['python', 'pandas'], p_limit => 1, p_offset => 1)),
  array['pyone'], 'paging is exact: the second page starts right after the first');
select is((select count(*)::int from public.search_talent(p_skills => array['numpy'])), 0,
  'no skill match, no result');
select ok(not exists (select 1 from public.search_talent(p_skills => array['pandas']) where username in ('hidden', 'teen')),
  'switched-off portfolios and minors never appear');
select is((select count(*)::int from public.search_talent(p_skills => '{}')), 3,
  'an empty list means no skill filter');
select is((select count(*)::int from public.search_talent()), 3, 'the old search without skills still works');
select is((select array_agg(username) from public.search_talent(
            p_skills => array['numpy', 'numpy', 'numpy', 'numpy', 'numpy', 'numpy', 'numpy', 'numpy', 'cpp'])),
  null::text[], 'only the first 8 skills are used');
reset role;

select * from finish();
rollback;
