-- pgTAP: client and learner messages and video calls on a hire request.
-- Only the two sides read them, only an accepted request opens them, blocks and
-- suspensions close them, call details are wiped when a call stops, and a
-- request that stops being accepted ends its live call.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(66);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000c1', 'buyer@example.test'),   -- client
  ('00000000-0000-0000-0000-0000000000c2', 'nora@example.test'),    -- learner on r1 and r2
  ('00000000-0000-0000-0000-0000000000c3', 'omar@example.test'),    -- learner on r3, outsider to r1
  ('00000000-0000-0000-0000-0000000000c4', 'other@example.test');   -- outsider
insert into public.profile_private (user_id, date_of_birth)
  select id, '1991-03-03' from auth.users where id::text like '00000000-0000-0000-0000-0000000000c_'
  on conflict (user_id) do update set date_of_birth = excluded.date_of_birth;
update public.profiles set onboarded_at = now(), username = split_part((select email from auth.users u where u.id = profiles.id), '@', 1)
 where id::text like '00000000-0000-0000-0000-0000000000c_';
update public.profiles set account_type = 'client' where id = '00000000-0000-0000-0000-0000000000c1';

insert into public.hire_requests (id, client_id, learner_id, title, message, status) values
  ('00000000-0000-0000-0000-00000000d001', '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000c2',
   'Sales dashboard', 'We need a sales dashboard built.', 'accepted'),
  ('00000000-0000-0000-0000-00000000d002', '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000c2',
   'Second job', 'A second job waiting for an answer.', 'withdrawn'),
  ('00000000-0000-0000-0000-00000000d003', '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000c3',
   'Data cleaning', 'Please clean this data set for us.', 'accepted');
insert into public.hire_requests (id, client_id, learner_id, title, message) values
  ('00000000-0000-0000-0000-00000000d004', '00000000-0000-0000-0000-0000000000c4', '00000000-0000-0000-0000-0000000000c3',
   'Pending job', 'This request is still pending an answer.');

create temp table ids (k text primary key, v uuid);
grant all on ids to public;   -- test bookkeeping only

-- The browser cannot write ---------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}';
select throws_ok($$ insert into public.hire_messages (request_id, sender_id, body)
  values ('00000000-0000-0000-0000-00000000d001', '00000000-0000-0000-0000-0000000000c1', 'hi') $$,
  '42501', null, 'messages cannot be inserted from the browser');
select throws_ok($$ insert into public.hire_calls (request_id, caller_id, callee_id, offer)
  values ('00000000-0000-0000-0000-00000000d001', '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000c2', 'v=0 offer text') $$,
  '42501', null, 'calls cannot be inserted from the browser');
select throws_ok($$ select public.send_hire_message('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000d001', 'hi') $$,
  '42501', null, 'the send function is server only');
select throws_ok($$ select public.start_hire_call('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000d001', 'v=0 offer text') $$,
  '42501', null, 'the call function is server only');
select throws_ok($$ select public.answer_hire_call('00000000-0000-0000-0000-0000000000c2', gen_random_uuid(), 'v=0 answer text') $$,
  '42501', null, 'answering is server only');
select throws_ok($$ select public.end_hire_call('00000000-0000-0000-0000-0000000000c2', gen_random_uuid()) $$,
  '42501', null, 'hanging up is server only');
reset role;
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select throws_ok($$ select * from public.hire_messages $$, '42501', null, 'signed-out visitors read no messages');
select throws_ok($$ select * from public.hire_calls $$, '42501', null, 'or calls');
reset role;

-- Messages -----------------------------------------------------------------------------------
set local role service_role;
select lives_ok($$ select public.send_hire_message('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000d001', '  Hello Nora!  ') $$,
  'the client messages on an accepted request');
select lives_ok($$ select public.send_hire_message('00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-00000000d001', 'Hi, happy to help.') $$,
  'the learner replies');
select lives_ok($$ select public.send_hire_message('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000d001', 'When can we start?') $$,
  'the client writes again');
select throws_ok($$ select public.send_hire_message('00000000-0000-0000-0000-0000000000c3', '00000000-0000-0000-0000-00000000d001', 'Let me in') $$,
  'P0002', 'request_not_found', 'an outsider cannot write in someone else''s request');
select throws_ok($$ select public.send_hire_message(null, '00000000-0000-0000-0000-00000000d001', 'Let me in') $$,
  'P0002', 'request_not_found', 'a missing user cannot write');
select throws_ok($$ select public.send_hire_message('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000d002', 'Still there?') $$,
  'P0001', 'request_not_open', 'a withdrawn request is closed');
select throws_ok($$ select public.send_hire_message('00000000-0000-0000-0000-0000000000c4', '00000000-0000-0000-0000-00000000d004', 'Hello?') $$,
  'P0001', 'request_not_open', 'a pending request is not open yet');
select throws_ok($$ select public.send_hire_message('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000d001', '   ') $$,
  '22023', 'invalid_message', 'empty messages are refused');
select throws_ok($$ select public.send_hire_message('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000d001', repeat('x', 2001)) $$,
  '22023', 'invalid_message', 'very long messages are refused');
reset role;

select is((select body from public.hire_messages order by id limit 1), 'Hello Nora!', 'messages are trimmed');
select is((select count(*)::int from public.notifications
            where user_id = '00000000-0000-0000-0000-0000000000c2' and kind = 'hire_message'), 1,
  'the learner gets one notification for the conversation');
select is((select link from public.notifications
            where user_id = '00000000-0000-0000-0000-0000000000c2' and kind = 'hire_message'),
  '/requests/00000000-0000-0000-0000-00000000d001', 'which links to the conversation');
select is((select count(*)::int from public.notifications
            where user_id = '00000000-0000-0000-0000-0000000000c1' and kind = 'hire_message'), 1,
  'the client gets one too');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}';
select is((select count(*)::int from public.hire_messages), 3, 'the learner reads the conversation');
select lives_ok($$ select public.mark_hire_chat_read('00000000-0000-0000-0000-00000000d001') $$, 'and marks it read');
select is((select count(*)::int from public.notifications where kind = 'hire_message' and read_at is null), 0,
  'which clears their message notification');
select throws_ok($$ update public.hire_messages set body = 'changed' $$, '42501', null, 'messages cannot be edited from the browser');
select throws_ok($$ delete from public.hire_messages $$, '42501', null, 'or deleted');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}';
select is((select count(*)::int from public.hire_messages), 3, 'the client reads it too');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000c3","role":"authenticated"}';
select is_empty($$ select 1 from public.hire_messages $$, 'another learner reads nothing');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000c4","role":"authenticated"}';
select is_empty($$ select 1 from public.hire_messages $$, 'an outsider reads nothing');
select lives_ok($$ select public.mark_hire_chat_read('00000000-0000-0000-0000-00000000d001') $$, 'marking someone else''s chat read is harmless');
reset role;
select is((select count(*)::int from public.notifications where kind = 'hire_message' and read_at is null), 1,
  'and changes nothing for them');

-- Calls ----------------------------------------------------------------------------------------
set local role service_role;
insert into ids values ('call1', public.start_hire_call('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000d001', 'v=0 offer one'));
select throws_ok($$ select public.start_hire_call('00000000-0000-0000-0000-0000000000c3', '00000000-0000-0000-0000-00000000d001', 'v=0 offer x') $$,
  'P0002', 'request_not_found', 'an outsider cannot call on someone else''s request');
select throws_ok($$ select public.start_hire_call('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000d001', 'short') $$,
  '22023', 'invalid_offer', 'a broken offer is refused');
select throws_ok($$ select public.start_hire_call('00000000-0000-0000-0000-0000000000c4', '00000000-0000-0000-0000-00000000d004', 'v=0 offer pending') $$,
  'P0001', 'request_not_open', 'a pending request cannot call');
reset role;
select is((select callee_id from public.hire_calls where id = (select v from ids where k = 'call1')),
  '00000000-0000-0000-0000-0000000000c2'::uuid, 'the call rings the other side');
select is((select count(*)::int from public.notifications where user_id = '00000000-0000-0000-0000-0000000000c2' and kind = 'hire_call'), 1,
  'who gets a call notification');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}';
select is((select offer from public.hire_calls), 'v=0 offer one', 'the callee reads the offer');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000c3","role":"authenticated"}';
select is_empty($$ select 1 from public.hire_calls $$, 'an outsider never sees the call');
reset role;

set local role service_role;
select throws_ok($$ select public.answer_hire_call('00000000-0000-0000-0000-0000000000c1', (select v from ids where k = 'call1'), 'v=0 answer') $$,
  'P0002', 'call_not_found', 'the caller cannot answer their own call');
select throws_ok($$ select public.answer_hire_call('00000000-0000-0000-0000-0000000000c3', (select v from ids where k = 'call1'), 'v=0 answer') $$,
  'P0002', 'call_not_found', 'an outsider cannot answer');
select throws_ok($$ select public.end_hire_call('00000000-0000-0000-0000-0000000000c3', (select v from ids where k = 'call1')) $$,
  'P0002', 'call_not_found', 'or hang up');
select lives_ok($$ select public.answer_hire_call('00000000-0000-0000-0000-0000000000c2', (select v from ids where k = 'call1'), 'v=0 answer one') $$,
  'the callee answers');
select throws_ok($$ select public.answer_hire_call('00000000-0000-0000-0000-0000000000c2', (select v from ids where k = 'call1'), 'v=0 answer again') $$,
  'P0001', 'call_over', 'a call is answered once');
select is(public.end_hire_call('00000000-0000-0000-0000-0000000000c1', (select v from ids where k = 'call1')),
  'ended'::public.hire_call_status, 'either side hangs up');
select is(public.end_hire_call('00000000-0000-0000-0000-0000000000c2', (select v from ids where k = 'call1')),
  'ended'::public.hire_call_status, 'hanging up twice is harmless');
reset role;
select ok((select offer is null and answer is null and ended_at is not null and answered_at is not null
             from public.hire_calls where id = (select v from ids where k = 'call1')),
  'connection details are wiped when the call stops');

-- Declined, replaced and expired calls
set local role service_role;
insert into ids values ('call2', public.start_hire_call('00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-00000000d001', 'v=0 offer two'));
select is(public.end_hire_call('00000000-0000-0000-0000-0000000000c1', (select v from ids where k = 'call2')),
  'declined'::public.hire_call_status, 'the callee declines a ringing call');
insert into ids values ('call3', public.start_hire_call('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000d001', 'v=0 offer three'));
insert into ids values ('call4', public.start_hire_call('00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-00000000d001', 'v=0 offer four'));
reset role;
select is((select status from public.hire_calls where id = (select v from ids where k = 'call3')),
  'missed'::public.hire_call_status, 'a new call replaces a ringing one');
select is((select count(*)::int from public.hire_calls
            where request_id = '00000000-0000-0000-0000-00000000d001' and status in ('ringing', 'active')), 1,
  'so there is only one live call per request');
update public.hire_calls set created_at = now() - interval '2 minutes' where id = (select v from ids where k = 'call4');
set local role service_role;
select is(public.answer_hire_call('00000000-0000-0000-0000-0000000000c1', (select v from ids where k = 'call4'), 'v=0 late answer'),
  false, 'a call that rang too long cannot be answered');
reset role;
select ok((select status = 'missed' and offer is null and answer is null and answered_at is null
             from public.hire_calls where id = (select v from ids where k = 'call4')),
  'and the late answer closes it as missed (the close is not rolled back)');

-- Why a ringing call stopped
set local role service_role;
select throws_ok($$ select public.end_hire_call('00000000-0000-0000-0000-0000000000c2', gen_random_uuid(), 'other') $$,
  'P0002', 'call_not_found', 'an unknown call is not found');
insert into ids values ('callT', public.start_hire_call('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000d001', 'v=0 offer timeout'));
select throws_ok($$ select public.end_hire_call('00000000-0000-0000-0000-0000000000c2', (select v from ids where k = 'callT'), 'because') $$,
  '22023', 'invalid_reason', 'an unknown reason is refused');
select is(public.end_hire_call('00000000-0000-0000-0000-0000000000c2', (select v from ids where k = 'callT'), 'timeout'),
  'missed'::public.hire_call_status, 'a callee whose ring timed out records a missed call, not a refusal');
insert into ids values ('callM', public.start_hire_call('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000d001', 'v=0 offer media'));
select is(public.end_hire_call('00000000-0000-0000-0000-0000000000c2', (select v from ids where k = 'callM'), 'media'),
  'failed'::public.hire_call_status, 'a callee whose camera failed records a failed call, not a refusal');
reset role;

-- Closing the request ends calls and messaging
set local role service_role;
insert into ids values ('call5', public.start_hire_call('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000d001', 'v=0 offer five'));
select lives_ok($$ select public.complete_hire_request('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000d001') $$,
  'the client marks the job finished');
reset role;
select ok((select status = 'ended' and offer is null from public.hire_calls where id = (select v from ids where k = 'call5')),
  'which ends the live call');
set local role service_role;
select throws_ok($$ select public.send_hire_message('00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-00000000d001', 'One more thing') $$,
  'P0001', 'request_not_open', 'a finished request takes no new messages');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}';
select is((select count(*)::int from public.hire_messages), 3, 'but its messages stay readable');
reset role;

-- Blocks and suspensions close it
set local role service_role;
select lives_ok($$ select public.send_hire_message('00000000-0000-0000-0000-0000000000c3', '00000000-0000-0000-0000-00000000d003', 'Before the block') $$,
  'another accepted request is open');
reset role;
set local role service_role;
insert into ids values ('call6', public.start_hire_call('00000000-0000-0000-0000-0000000000c3', '00000000-0000-0000-0000-00000000d003', 'v=0 offer six'));
select lives_ok($$ select public.answer_hire_call('00000000-0000-0000-0000-0000000000c1', (select v from ids where k = 'call6'), 'v=0 answer six') $$,
  'a call goes live on it');
reset role;
insert into public.hiring_restrictions (user_id, suspended) values ('00000000-0000-0000-0000-0000000000c1', true);
select ok((select status = 'ended' and offer is null and answer is null from public.hire_calls where id = (select v from ids where k = 'call6')),
  'a hiring suspension ends the live call at once');
set local role service_role;
select throws_ok($$ select public.send_hire_message('00000000-0000-0000-0000-0000000000c3', '00000000-0000-0000-0000-00000000d003', 'After suspension') $$,
  '42501', 'blocked', 'a suspended client cannot be messaged');
reset role;
delete from public.hiring_restrictions where user_id = '00000000-0000-0000-0000-0000000000c1';
set local role service_role;
insert into ids values ('call7', public.start_hire_call('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000d003', 'v=0 offer seven'));
select lives_ok($$ select public.answer_hire_call('00000000-0000-0000-0000-0000000000c3', (select v from ids where k = 'call7'), 'v=0 answer seven') $$,
  'after the suspension is lifted a call goes live again');
reset role;
insert into public.blocks (blocker_id, blocked_id) values ('00000000-0000-0000-0000-0000000000c3', '00000000-0000-0000-0000-0000000000c1');
set local role service_role;
select throws_ok($$ select public.start_hire_call('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000d003', 'v=0 offer blocked') $$,
  '42501', 'blocked', 'a block stops calls');
reset role;
select ok((select status = 'ended' and offer is null and answer is null from public.hire_calls where id = (select v from ids where k = 'call7')),
  'and ends the live call on an accepted request at once');

select * from finish();
rollback;
