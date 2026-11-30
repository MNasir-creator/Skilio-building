-- pgTAP: community directory, profiles, pictures, connections and messages.
-- Adults only, off by default, signed-in members only, connection before
-- messaging, only the two people read a conversation, blocks cut both ways.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(61);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'ana@example.test'),    -- adult learner, listed
  ('00000000-0000-0000-0000-0000000000a2', 'paul@example.test'),   -- adult learner, not listed
  ('00000000-0000-0000-0000-0000000000a3', 'tina@example.test'),   -- 15 years old
  ('00000000-0000-0000-0000-0000000000a4', 'lee@example.test'),    -- adult learner (viewer)
  ('00000000-0000-0000-0000-0000000000a5', 'hirer@example.test'),  -- client
  ('00000000-0000-0000-0000-0000000000a6', 'admin2@example.test'); -- admin
insert into public.profile_private (user_id, date_of_birth)
  select id, case when email = 'tina@example.test' then (current_date - interval '15 years')::date else '1992-05-05' end
    from auth.users where id::text like '00000000-0000-0000-0000-0000000000a_'
  on conflict (user_id) do update set date_of_birth = excluded.date_of_birth;
update public.profiles set onboarded_at = now(), username = split_part((select email from auth.users u where u.id = profiles.id), '@', 1)
 where id::text like '00000000-0000-0000-0000-0000000000a_';
update public.profiles set account_type = 'client' where id = '00000000-0000-0000-0000-0000000000a5';
insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-0000000000a6', 'admin');
insert into public.user_stats (user_id, total_xp, points, level, current_streak, longest_streak)
values ('00000000-0000-0000-0000-0000000000a1', 1200, 120, 6, 3, 9);

create temp table ids (k text primary key, v uuid);
grant all on ids to public;   -- test bookkeeping only

-- Switching on ---------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
select lives_ok($$ insert into public.community_profiles (user_id, is_listed, headline, open_to_collaborate, collaborate_note)
  values ('00000000-0000-0000-0000-0000000000a1', true, 'Pandas fan', true, 'Looking for a data viz partner') $$,
  'an adult learner switches their community profile on');
select throws_ok($$ update public.community_profiles set hidden_by_admin = false $$, '42501', null,
  'the moderator flag cannot be written from the browser');
select throws_ok($$ update public.profiles set avatar_path = '00000000-0000-0000-0000-0000000000a1/x.png'
  where id = '00000000-0000-0000-0000-0000000000a1' $$, '42501', null, 'the picture path is set by the server only');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}';
select lives_ok($$ insert into public.community_profiles (user_id, is_listed, headline)
  values ('00000000-0000-0000-0000-0000000000a2', false, 'Quiet Paul') $$, 'another adult keeps theirs off');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a3","role":"authenticated"}';
select throws_ok($$ insert into public.community_profiles (user_id, is_listed) values ('00000000-0000-0000-0000-0000000000a3', true) $$,
  '23514', 'community_adults_only', 'a 15-year-old cannot be listed');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a5","role":"authenticated"}';
select throws_ok($$ insert into public.community_profiles (user_id, is_listed) values ('00000000-0000-0000-0000-0000000000a5', true) $$,
  '23514', 'community_adults_only', 'client accounts browse but are not listed');
reset role;

-- Directory and profiles: signed-in adults only ---------------------------------------------
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select throws_ok($$ select * from public.community_search() $$, '42501', null, 'signed-out visitors cannot browse');
select throws_ok($$ select public.community_profile('ana') $$, '42501', null, 'or open profiles');
select ok(public.avatar_access('ana') is null, 'or see pictures of people who are not public');
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a4","role":"authenticated"}';
select is((select array_agg(username) from public.community_search()), array['ana'], 'an adult sees only the switched-on profile');
select ok(public.community_profile('ana') is not null, 'and can open it');
select ok(public.community_profile('paul') is null, 'a switched-off profile never opens by link');
select ok(public.community_profile('tina') is null, 'a minor''s profile never opens');
select is((public.community_profile('ana') -> 'stats' ->> 'level')::int, 6, 'the profile shows stats');
select is((public.community_profile('ana') -> 'stats' ->> 'longest_streak')::int, 9, 'including streaks');
select is((select count(*)::int from public.community_search(p_open_only => true)), 1, 'open-to-collaborate filter works');
select is((select count(*)::int from public.community_search(p_min_level => 7)), 0, 'level filter works');
select is((select count(*)::int from public.community_search(p_query => 'pandas')), 1, 'text search finds the headline');
select is((select count(*)::int from public.community_search(p_verified_only => true)), 0, 'verified-only filter works');
select is_empty($$ select 1 from public.community_profiles where user_id <> '00000000-0000-0000-0000-0000000000a4' $$,
  'nobody reads community rows directly');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a3","role":"authenticated"}';
select throws_ok($$ select * from public.community_search() $$, '42501', 'adults_only', 'a minor cannot browse the community');
select ok(public.community_profile('ana') is null, 'or open adult profiles');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a5","role":"authenticated"}';
select is((select array_agg(username) from public.community_search()), array['ana'], 'clients can browse the community');
reset role;

-- Connections and messages -----------------------------------------------------------------
set local role service_role;
select throws_ok($$ select public.send_connection_request('00000000-0000-0000-0000-0000000000a4', 'paul', 'hi') $$,
  'P0002', 'profile_not_found', 'nobody can reach a switched-off profile');
select throws_ok($$ select public.send_connection_request('00000000-0000-0000-0000-0000000000a3', 'ana', 'hi') $$,
  '42501', 'adults_only', 'a minor cannot send connection requests');
insert into ids values ('c', public.send_connection_request('00000000-0000-0000-0000-0000000000a4', 'ana', 'Want to build a dashboard?'));
select throws_ok($$ select public.send_connection_request('00000000-0000-0000-0000-0000000000a4', 'ana', 'again') $$,
  'P0001', 'already_connected', 'one request per pair');
select throws_ok($$ select public.send_connection_request('00000000-0000-0000-0000-0000000000a1', 'lee', 'back') $$,
  'P0002', 'profile_not_found', 'and nobody reaches a profile that is not listed, even to reply');
select throws_ok($$ select public.send_direct_message('00000000-0000-0000-0000-0000000000a4', (select v from ids where k = 'c'), 'Hello?') $$,
  'P0001', 'not_connected', 'no messages before the request is accepted');
select throws_ok($$ select public.respond_connection('00000000-0000-0000-0000-0000000000a4', (select v from ids where k = 'c'), true) $$,
  'P0002', 'connection_not_found', 'only the person asked can accept');
select lives_ok($$ select public.respond_connection('00000000-0000-0000-0000-0000000000a1', (select v from ids where k = 'c'), true) $$,
  'the person asked accepts');
select lives_ok($$ select public.send_direct_message('00000000-0000-0000-0000-0000000000a4', (select v from ids where k = 'c'), 'Hello Ana') $$,
  'now they can message');
select lives_ok($$ select public.send_direct_message('00000000-0000-0000-0000-0000000000a4', (select v from ids where k = 'c'), 'Second message') $$,
  'more than once');
select throws_ok($$ select public.send_direct_message('00000000-0000-0000-0000-0000000000a5', (select v from ids where k = 'c'), 'Intruding') $$,
  'P0002', 'connection_not_found', 'outsiders cannot post into a conversation');
reset role;
select is((select count(*)::int from public.notifications where user_id = '00000000-0000-0000-0000-0000000000a1' and kind = 'message' and read_at is null), 1,
  'one unread notification per conversation, not one per message');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
select is((select count(*)::int from public.direct_messages), 2, 'the two people read their conversation');
select is((select count(*)::int from public.my_connections()), 1, 'and see it in their list');
select lives_ok($$ select public.mark_conversation_read((select v from ids where k = 'c')) $$, 'opening it marks it read');
select is((select count(*)::int from public.notifications where kind = 'message' and read_at is null), 0, 'no unread left');
select throws_ok($$ insert into public.direct_messages (connection_id, sender_id, body)
  values ((select v from ids where k = 'c'), '00000000-0000-0000-0000-0000000000a1', 'forged') $$, '42501', null,
  'messages cannot be written directly from the browser');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a5","role":"authenticated"}';
select is_empty($$ select 1 from public.direct_messages $$, 'nobody else reads the conversation');
select is_empty($$ select 1 from public.connections $$, 'or sees who is connected');
reset role;

-- Declines have a cooldown ----------------------------------------------------------------
set local role service_role;
insert into ids values ('c2', public.send_connection_request('00000000-0000-0000-0000-0000000000a5', 'ana', 'Hiring?'));
select lives_ok($$ select public.respond_connection('00000000-0000-0000-0000-0000000000a1', (select v from ids where k = 'c2'), false) $$,
  'a request can be declined');
select throws_ok($$ select public.send_connection_request('00000000-0000-0000-0000-0000000000a5', 'ana', 'Please?') $$,
  'P0001', 'recently_declined', 'and cannot be repeated straight away');
reset role;

-- Pictures ----------------------------------------------------------------------------------
set local role service_role;
select throws_ok($$ select public.set_avatar('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000a4/stolen.png') $$,
  '42501', 'not_allowed', 'a picture path must be in the owner''s own folder');
select lives_ok($$ select public.set_avatar('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000a1/me.png') $$,
  'the server sets a checked picture');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a4","role":"authenticated"}';
select is(public.avatar_access('ana'), '00000000-0000-0000-0000-0000000000a1/me.png', 'members who may see the profile see the picture');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a3","role":"authenticated"}';
select ok(public.avatar_access('ana') is null, 'a minor does not');
reset role;

-- Reports -----------------------------------------------------------------------------------
set local role service_role;
select ok(public.file_report('00000000-0000-0000-0000-0000000000a4', 'profile', '00000000-0000-0000-0000-0000000000a1', 'spam', '') is not null,
  'a community profile can be reported by someone who can see it');
reset role;

-- Blocks ------------------------------------------------------------------------------------
set local role service_role;
select lives_ok($$ select public.block_user('00000000-0000-0000-0000-0000000000a1', 'lee') $$, 'Ana blocks Lee');
select throws_ok($$ select public.send_direct_message('00000000-0000-0000-0000-0000000000a4', (select v from ids where k = 'c'), 'Still there?') $$,
  '42501', 'blocked', 'a blocked person cannot message');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a4","role":"authenticated"}';
select ok(public.community_profile('ana') is null, 'or open the profile');
select is_empty($$ select * from public.community_search() $$, 'or find it');
select ok(public.avatar_access('ana') is null, 'or see the picture');
reset role;
set local role service_role;
select lives_ok($$ select public.unblock_user('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000a4') $$, 'and unblocks');
select lives_ok($$ select public.remove_connection('00000000-0000-0000-0000-0000000000a4', (select v from ids where k = 'c')) $$,
  'either side can end a connection');
reset role;
select is((select count(*)::int from public.direct_messages), 0, 'ending it removes the conversation');

-- Moderation --------------------------------------------------------------------------------
set local role service_role;
select throws_ok($$ select public.moderate_community('00000000-0000-0000-0000-0000000000a4', '00000000-0000-0000-0000-0000000000a1', true, 'x') $$,
  '42501', 'not_allowed', 'only admins moderate');
select lives_ok($$ select public.moderate_community('00000000-0000-0000-0000-0000000000a6', '00000000-0000-0000-0000-0000000000a1', true, 'Spam') $$,
  'an admin hides a community profile');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a4","role":"authenticated"}';
select ok(public.community_profile('ana') is null, 'a hidden profile disappears');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
select ok((public.community_profile('ana') ->> 'hidden_by_admin')::boolean, 'its owner sees why');
reset role;
select ok(exists (select 1 from public.audit_log where action = 'moderation.hide_community'), 'the action is audit-logged');

select * from finish();
rollback;
