-- pgTAP: hiring needs are private to the client who saved them, and only an
-- active adult client can save them.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(15);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000e1', 'hirer1@example.test'),   -- client
  ('00000000-0000-0000-0000-0000000000e2', 'hirer2@example.test'),   -- client, suspended later
  ('00000000-0000-0000-0000-0000000000e3', 'learn1@example.test');   -- learner
insert into public.profile_private (user_id, date_of_birth)
  select id, '1988-08-08' from auth.users where id::text like '00000000-0000-0000-0000-0000000000e_'
  on conflict (user_id) do update set date_of_birth = excluded.date_of_birth;
update public.profiles set onboarded_at = now(), username = split_part((select email from auth.users u where u.id = profiles.id), '@', 1)
 where id::text like '00000000-0000-0000-0000-0000000000e_';
update public.profiles set account_type = 'client'
 where id in ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000e2');

set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select throws_ok($$ select * from public.client_hiring_needs $$, '42501', null, 'signed-out visitors read nothing');
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1","role":"authenticated"}';
select lives_ok($$ insert into public.client_hiring_needs (user_id, skills, min_level, job_status, country, role_note)
  values ('00000000-0000-0000-0000-0000000000e1', array['python','pandas'], 3, 'unemployed_looking', 'Pakistan', 'Data analyst') $$,
  'a client saves their hiring needs');
select lives_ok($$ update public.client_hiring_needs set min_level = 5 $$, 'and changes them');
select is((select min_level from public.client_hiring_needs), 5, 'the change is saved');
select throws_ok($$ insert into public.client_hiring_needs (user_id) values ('00000000-0000-0000-0000-0000000000e2') $$,
  '42501', null, 'nobody saves needs for someone else');
select throws_ok($$ update public.client_hiring_needs set updated_at = now() - interval '1 day' $$,
  '42501', null, 'the timestamp is not writable');
select throws_ok($$ update public.client_hiring_needs set user_id = '00000000-0000-0000-0000-0000000000e2' $$,
  '42501', null, 'a row cannot be handed to someone else');
select throws_ok($$ update public.client_hiring_needs set skills = array['Not A Slug!'] $$,
  '23514', null, 'skills must be skill slugs');
select throws_ok($$ update public.client_hiring_needs set skills = array['a','b','c','d','e','f','g','h','i'] $$,
  '23514', null, 'at most eight skills');

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e2","role":"authenticated"}';
select is_empty($$ select 1 from public.client_hiring_needs $$, 'another client cannot read them');
select lives_ok($$ update public.client_hiring_needs set min_level = 1 $$, 'or change them (no rows match)');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e3","role":"authenticated"}';
select throws_ok($$ insert into public.client_hiring_needs (user_id) values ('00000000-0000-0000-0000-0000000000e3') $$,
  '42501', null, 'a learner account cannot save hiring needs');
reset role;

select is((select min_level from public.client_hiring_needs where user_id = '00000000-0000-0000-0000-0000000000e1'), 5,
  'the other client changed nothing');

insert into public.hiring_restrictions (user_id, suspended) values ('00000000-0000-0000-0000-0000000000e2', true);
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e2","role":"authenticated"}';
select throws_ok($$ insert into public.client_hiring_needs (user_id) values ('00000000-0000-0000-0000-0000000000e2') $$,
  '42501', null, 'a suspended client cannot save hiring needs');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1","role":"authenticated"}';
select lives_ok($$ delete from public.client_hiring_needs $$, 'a client deletes their own needs');
reset role;

select * from finish();
rollback;
