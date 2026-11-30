-- pgTAP: identity tables. Proves one user cannot read or change another
-- user's data and cannot give themselves a role.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(50);

-- Fixtures -------------------------------------------------------------------
-- Alice (adult learner), Bob (minor), Carol (admin).
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'alice@example.test'),
  ('00000000-0000-0000-0000-00000000000b', 'bob@example.test'),
  ('00000000-0000-0000-0000-00000000000c', 'carol@example.test');

select is(
  (select count(*)::int from public.profiles where id in (
    '00000000-0000-0000-0000-00000000000a',
    '00000000-0000-0000-0000-00000000000b',
    '00000000-0000-0000-0000-00000000000c')),
  3, 'sign-up trigger creates a profile per user');
select is(
  (select count(*)::int from public.privacy_settings where not leaderboard_visible
     and user_id in ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b')),
  2, 'privacy settings are created private by default');
select is(
  (select account_type::text from public.profiles where id = '00000000-0000-0000-0000-00000000000a'),
  'learner', 'new accounts are learners');
select is_empty(
  $$ select 1 from public.user_roles where user_id = '00000000-0000-0000-0000-00000000000a' $$,
  'sign-up grants no staff role');

select lives_ok($$ select public.complete_onboarding(
  '00000000-0000-0000-0000-00000000000a', 'alice', 'Alice', (current_date - interval '30 years')::date,
  'Europe/Berlin', 'learner') $$, 'adult can onboard');
select lives_ok($$ select public.complete_onboarding(
  '00000000-0000-0000-0000-00000000000b', 'bob', 'Bob', (current_date - interval '15 years')::date,
  'Asia/Karachi', 'learner') $$, '15-year-old can onboard as learner');
select lives_ok($$ select public.complete_onboarding(
  '00000000-0000-0000-0000-00000000000c', 'carol', 'Carol', (current_date - interval '40 years')::date,
  'UTC', 'learner') $$, 'third user onboards');
insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-00000000000c', 'admin');
insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-00000000000b', 'mentor');

-- Act as Alice ---------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';

select is((select count(*)::int from public.profiles), 1, 'Alice sees exactly one profile');
select is((select username from public.profiles), 'alice', '... and it is her own');
select is_empty(
  $$ select 1 from public.profiles where id = '00000000-0000-0000-0000-00000000000b' $$,
  'Alice cannot read Bob''s profile');
select is_empty(
  $$ select 1 from public.profile_private where user_id = '00000000-0000-0000-0000-00000000000b' $$,
  'Alice cannot read Bob''s date of birth');
select is_empty(
  $$ select 1 from public.privacy_settings where user_id = '00000000-0000-0000-0000-00000000000b' $$,
  'Alice cannot read Bob''s privacy settings');
select is_empty(
  $$ select 1 from public.user_roles where user_id = '00000000-0000-0000-0000-00000000000b' $$,
  'Alice cannot read Bob''s roles');
select is((select count(*)::int from public.profile_private), 1, 'Alice can read her own date of birth');

-- Attempts to change Bob's data (RLS hides the rows, so nothing changes).
update public.profiles set display_name = 'hacked' where id = '00000000-0000-0000-0000-00000000000b';
update public.privacy_settings set leaderboard_visible = true
  where user_id = '00000000-0000-0000-0000-00000000000b';

-- Allowed changes to her own row.
select lives_ok($$ update public.profiles set display_name = 'Alice A.', bio = 'Hi'
  where id = '00000000-0000-0000-0000-00000000000a' $$, 'Alice can edit her display name and bio');
select lives_ok($$ update public.privacy_settings set leaderboard_visible = true
  where user_id = '00000000-0000-0000-0000-00000000000a' $$, 'Alice can change her leaderboard visibility');

-- Forbidden columns on her own row.
select throws_ok($$ update public.profiles set account_type = 'client'
  where id = '00000000-0000-0000-0000-00000000000a' $$, '42501', null,
  'Alice cannot change her account type directly');
select throws_ok($$ update public.profiles set username = 'admin'
  where id = '00000000-0000-0000-0000-00000000000a' $$, '42501', null,
  'Alice cannot change her username directly');
select throws_ok($$ update public.profiles set timezone = 'UTC'
  where id = '00000000-0000-0000-0000-00000000000a' $$, '42501', null,
  'Alice cannot change her time zone directly (bypassing the 30-day limit)');
select throws_ok($$ update public.profiles set onboarded_at = null
  where id = '00000000-0000-0000-0000-00000000000a' $$, '42501', null,
  'Alice cannot reset her onboarding');
select throws_ok($$ update public.profiles set id = '00000000-0000-0000-0000-00000000000b'
  where id = '00000000-0000-0000-0000-00000000000a' $$, '42501', null,
  'Alice cannot change her profile id');
select throws_ok($$ update public.profile_private set date_of_birth = '2000-01-01' $$, '42501', null,
  'Alice cannot change her date of birth directly');
select throws_ok($$ insert into public.profiles (id) values (gen_random_uuid()) $$, '42501', null,
  'Alice cannot insert profiles');
select throws_ok($$ delete from public.profiles $$, '42501', null, 'Alice cannot delete profiles');

-- Roles: no self-promotion by any route.
select throws_ok($$ insert into public.user_roles (user_id, role)
  values ('00000000-0000-0000-0000-00000000000a', 'admin') $$, '42501', null,
  'Alice cannot give herself the admin role');
select throws_ok($$ update public.user_roles set user_id = '00000000-0000-0000-0000-00000000000a' $$,
  '42501', null, 'Alice cannot move someone else''s role to herself');
select throws_ok($$ delete from public.user_roles $$, '42501', null, 'Alice cannot delete roles');
select throws_ok($$ select public.admin_set_role('00000000-0000-0000-0000-00000000000c',
  '00000000-0000-0000-0000-00000000000a', 'admin', true) $$, '42501', null,
  'Alice cannot call admin_set_role, even naming an admin as the actor');
select throws_ok($$ select public.bootstrap_first_admin('alice@example.test') $$, '42501', null,
  'Alice cannot call bootstrap_first_admin');
select throws_ok($$ select public.complete_onboarding('00000000-0000-0000-0000-00000000000a',
  'x_x', null, '1990-01-01', 'UTC', 'client') $$, '42501', null,
  'Alice cannot call complete_onboarding');
select throws_ok($$ select public.change_timezone('00000000-0000-0000-0000-00000000000a', 'UTC', 0) $$,
  '42501', null, 'Alice cannot call change_timezone (cooldown is set by the server)');
select ok(not public.has_role('admin'), 'has_role(admin) is false for Alice');
select throws_ok($$ select * from public.audit_log $$, '42501', null, 'Alice cannot read the audit log');

reset role;

-- Verify as the owner that nothing of Bob's changed and Alice's edits stuck.
select is(
  (select display_name from public.profiles where id = '00000000-0000-0000-0000-00000000000b'),
  'Bob', 'Bob''s display name is unchanged');
select ok(
  (select not leaderboard_visible from public.privacy_settings
     where user_id = '00000000-0000-0000-0000-00000000000b'),
  'Bob''s privacy setting is unchanged');
select is(
  (select display_name from public.profiles where id = '00000000-0000-0000-0000-00000000000a'),
  'Alice A.', 'Alice''s own edit was saved');
select is(
  (select count(*)::int from public.user_roles where user_id = '00000000-0000-0000-0000-00000000000a'),
  0, 'Alice still has no roles');

-- Anonymous visitors ------------------------------------------------------------
set local role anon;
select throws_ok($$ select * from public.profiles $$, '42501', null, 'anon cannot read profiles');
select throws_ok($$ select * from public.user_roles $$, '42501', null, 'anon cannot read roles');
reset role;

-- Server-only rules (service_role) -------------------------------------------------
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000d1', 'kid@example.test'),
  ('00000000-0000-0000-0000-0000000000d2', 'teen@example.test');
set local role service_role;
select throws_ok($$ select public.complete_onboarding('00000000-0000-0000-0000-0000000000d1',
  'kid', null, (current_date - interval '12 years')::date, 'UTC', 'learner') $$, '23514', null,
  'under-13 sign-up is refused');
select throws_ok($$ select public.complete_onboarding('00000000-0000-0000-0000-0000000000d2',
  'teen', null, (current_date - interval '16 years')::date, 'UTC', 'client') $$, '23514', null,
  'under-18 cannot be a client');
select throws_ok($$ select public.complete_onboarding('00000000-0000-0000-0000-0000000000d2',
  'teen', null, (current_date - interval '16 years')::date, 'Mars/Olympus', 'learner') $$, '23514', null,
  'invalid time zone is refused');

select lives_ok($$ select public.change_timezone('00000000-0000-0000-0000-00000000000a', 'Asia/Tokyo', 30) $$,
  'first time zone change is allowed');
select throws_ok($$ select public.change_timezone('00000000-0000-0000-0000-00000000000a', 'Europe/Paris', 30) $$,
  'P0001', 'timezone_change_too_soon', 'second change within 30 days is refused');

select throws_ok($$ select public.admin_set_role('00000000-0000-0000-0000-00000000000a',
  '00000000-0000-0000-0000-00000000000a', 'admin', true) $$, '42501', null,
  'a non-admin actor cannot grant roles even through the server');
select lives_ok($$ select public.admin_set_role('00000000-0000-0000-0000-00000000000c',
  '00000000-0000-0000-0000-00000000000a', 'mentor', true) $$, 'an admin can grant a role');
select is(
  (select count(*)::int from public.audit_log where action = 'role.granted'
     and target_id = '00000000-0000-0000-0000-00000000000a'),
  1, 'the grant is written to the audit log');
select throws_ok($$ select public.admin_set_role('00000000-0000-0000-0000-00000000000c',
  '00000000-0000-0000-0000-00000000000c', 'admin', false) $$, 'P0001', null,
  'an admin cannot remove their own admin role');
select throws_ok($$ select public.bootstrap_first_admin('alice@example.test') $$, 'P0001', null,
  'bootstrap refuses once an admin exists');
reset role;

-- Deleting an account removes its rows.
delete from auth.users where id = '00000000-0000-0000-0000-00000000000b';
select is_empty(
  $$ select 1 from public.profiles where id = '00000000-0000-0000-0000-00000000000b'
     union all select 1 from public.user_roles where user_id = '00000000-0000-0000-0000-00000000000b' $$,
  'deleting a user removes their profile and roles');

select * from finish();
rollback;
