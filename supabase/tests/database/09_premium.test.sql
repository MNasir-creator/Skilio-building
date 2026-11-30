-- pgTAP: Premium. Successful, failed, repeated, cancelled and expired
-- subscription events; out-of-order delivery; free users refused by every
-- premium function; AI caps and hints-first; certificates.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(60);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000b1', 'payer@example.test'),
  ('00000000-0000-0000-0000-0000000000b2', 'free@example.test'),
  ('00000000-0000-0000-0000-0000000000b3', 'declined@example.test'),
  ('00000000-0000-0000-0000-0000000000b4', 'admin3@example.test');
insert into public.profile_private (user_id, date_of_birth)
  select id, '1990-01-01' from auth.users where id::text like '00000000-0000-0000-0000-0000000000b_'
  on conflict do nothing;
update public.profiles set onboarded_at = now(), username = split_part((select email from auth.users u where u.id = profiles.id), '@', 1)
 where id::text like '00000000-0000-0000-0000-0000000000b_';
insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-0000000000b4', 'admin');

create temp table ids (k text primary key, v text);
grant all on ids to public;   -- test bookkeeping only

-- Successful payment ------------------------------------------------------------------------
set local role service_role;
select lives_ok($$ select public.start_checkout('00000000-0000-0000-0000-0000000000b1', 'mock', 'cs_1', 'monthly') $$,
  'a member starts a monthly checkout');
select is((select amount_cents from public.checkout_sessions where provider_session_id = 'cs_1'), 900,
  'the price comes from settings, not the browser');
select ok(not private.is_premium('00000000-0000-0000-0000-0000000000b1'), 'not Premium before payment');
select is(public.apply_payment_event('mock', 'evt_1', 'checkout.completed', now(),
  '{"session_id": "cs_1", "subscription_id": "sub_1", "customer_id": "cus_1"}'), 'activated', 'a successful payment activates');
select ok(private.is_premium('00000000-0000-0000-0000-0000000000b1'), 'and the member is Premium');
select ok((select current_period_end from public.subscriptions where provider_subscription_id = 'sub_1') > now() + interval '27 days',
  'for one paid month');

-- Repeated events ---------------------------------------------------------------------------
select is(public.apply_payment_event('mock', 'evt_1', 'checkout.completed', now(),
  '{"session_id": "cs_1", "subscription_id": "sub_1"}'), 'duplicate', 'the same event again is a duplicate');
select is((select count(*)::int from public.subscriptions where user_id = '00000000-0000-0000-0000-0000000000b1'), 1,
  'and creates nothing');
select is(public.apply_payment_event('mock', 'evt_1b', 'checkout.completed', now(),
  '{"session_id": "cs_1", "subscription_id": "sub_1b"}'), 'session_already_completed',
  'a second completion event for the same checkout is refused');
select is((select count(*)::int from public.payment_events where event_id = 'evt_1'), 1, 'each event is stored once');
select throws_ok($$ select public.start_checkout('00000000-0000-0000-0000-0000000000b1', 'mock', 'cs_x', 'yearly') $$,
  'P0001', 'already_premium', 'a Premium member cannot buy twice');

-- Failed payment ----------------------------------------------------------------------------
select lives_ok($$ select public.start_checkout('00000000-0000-0000-0000-0000000000b3', 'mock', 'cs_3', 'yearly') $$,
  'another member starts a yearly checkout');
select is(public.apply_payment_event('mock', 'evt_3', 'checkout.failed', now(), '{"session_id": "cs_3"}'), 'checkout_failed',
  'a declined card fails the checkout');
select ok(not private.is_premium('00000000-0000-0000-0000-0000000000b3'), 'and gives no Premium');
select is(public.apply_payment_event('mock', 'evt_3b', 'checkout.completed', now(),
  '{"session_id": "cs_3", "subscription_id": "sub_3"}'), 'session_already_failed', 'a failed checkout cannot be completed later');
select is(public.apply_payment_event('mock', 'evt_4', 'payment.failed', now() + interval '1 second',
  '{"subscription_id": "sub_1"}'), 'past_due', 'a failed renewal marks the subscription past due');
select ok(not private.is_premium('00000000-0000-0000-0000-0000000000b1'), 'which ends Premium until it is paid');
select is(public.apply_payment_event('mock', 'evt_5', 'subscription.renewed', now() + interval '2 seconds',
  jsonb_build_object('subscription_id', 'sub_1', 'period_end', now() + interval '2 months')), 'renewed', 'a successful retry renews');
select ok(private.is_premium('00000000-0000-0000-0000-0000000000b1'), 'and Premium is back');

-- Out of order ------------------------------------------------------------------------------
select is(public.apply_payment_event('mock', 'evt_old', 'payment.failed', now() - interval '1 day',
  '{"subscription_id": "sub_1"}'), 'stale', 'an older event delivered late changes nothing');
select ok(private.is_premium('00000000-0000-0000-0000-0000000000b1'), 'Premium stays');
select is(public.apply_payment_event('mock', 'evt_unknown', 'subscription.renewed', now(),
  '{"subscription_id": "sub_nobody"}'), 'unknown_subscription', 'events for unknown subscriptions do nothing');
select is(public.apply_payment_event('mock', 'evt_misc', 'customer.updated', now(), '{}'), 'ignored', 'unknown event types are ignored');

-- Cancelled ---------------------------------------------------------------------------------
select is(public.apply_payment_event('mock', 'evt_6', 'subscription.canceled', now() + interval '3 seconds',
  '{"subscription_id": "sub_1"}'), 'cancel_at_period_end', 'cancelling keeps the paid period');
select ok(private.is_premium('00000000-0000-0000-0000-0000000000b1'), 'Premium continues until the period ends');
select ok((select cancel_at_period_end from public.subscriptions where provider_subscription_id = 'sub_1'), 'and is marked to end');
select is((select count(*)::int from public.subscription_for_cancel('00000000-0000-0000-0000-0000000000b1')), 0,
  'there is nothing left to cancel');

-- Expired -----------------------------------------------------------------------------------
select is(public.apply_payment_event('mock', 'evt_7', 'subscription.expired', now() + interval '4 seconds',
  '{"subscription_id": "sub_1"}'), 'expired', 'expiry ends the subscription');
select ok(not private.is_premium('00000000-0000-0000-0000-0000000000b1'), 'and Premium ends');
select is(public.apply_payment_event('mock', 'evt_8', 'subscription.renewed', now() + interval '5 seconds',
  jsonb_build_object('subscription_id', 'sub_1', 'period_end', now() + interval '1 year')), 'already_expired',
  'an expired subscription is not revived by a late renewal');
select ok(not private.is_premium('00000000-0000-0000-0000-0000000000b1'), 'still not Premium');
-- A period that ran out without an event also ends Premium.
update public.subscriptions set status = 'active', current_period_end = now() - interval '1 minute' where provider_subscription_id = 'sub_1';
select ok(not private.is_premium('00000000-0000-0000-0000-0000000000b1'), 'a paid period in the past is not Premium');
update public.subscriptions set current_period_end = now() + interval '1 month' where provider_subscription_id = 'sub_1';
reset role;

-- Browsers cannot write any of it ------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}';
select throws_ok($$ insert into public.subscriptions (user_id, provider, provider_subscription_id, plan, status, current_period_end, last_event_at)
  values ('00000000-0000-0000-0000-0000000000b2', 'mock', 'forged', 'yearly', 'active', now() + interval '1 year', now()) $$,
  '42501', null, 'a free member cannot give themselves a subscription');
select throws_ok($$ select public.apply_payment_event('mock', 'forged', 'checkout.completed', now(), '{}') $$, '42501', null,
  'or call the payment event function');
select throws_ok($$ select 1 from public.payment_events $$, '42501', null, 'or read payment events');
select is_empty($$ select 1 from public.subscriptions $$, 'and sees no one else''s subscription');
select is((select is_premium from public.my_premium()), false, 'my_premium says free');

-- Free users cannot use premium functions ---------------------------------------------------
reset role;
set local role service_role;
select throws_ok($$ select public.reserve_ai_message('00000000-0000-0000-0000-0000000000b2', 'lesson', gen_random_uuid(), 'hint', 0.1) $$,
  '42501', 'premium_required', 'a free member cannot use AI Tutor Plus');
select throws_ok($$ select public.issue_certificate('00000000-0000-0000-0000-0000000000b2', 'course', gen_random_uuid()) $$,
  '42501', 'premium_required', 'or claim a certificate');
reset role;
set local role authenticated;
select throws_ok($$ select public.reserve_ai_message('00000000-0000-0000-0000-0000000000b1', 'lesson', gen_random_uuid(), 'hint', 0) $$,
  '42501', null, 'browsers cannot reserve tutor messages directly');
select throws_ok($$ select public.issue_certificate('00000000-0000-0000-0000-0000000000b1', 'course', gen_random_uuid()) $$,
  '42501', null, 'or issue certificates');
reset role;

-- AI Tutor Plus caps -------------------------------------------------------------------------
set local role service_role;
insert into ids values ('lesson', gen_random_uuid()::text);
select throws_ok($$ select public.reserve_ai_message('00000000-0000-0000-0000-0000000000b1', 'lesson', (select v::uuid from ids where k = 'lesson'), 'answer', 0.1) $$,
  'P0001', 'hints_first', 'a full answer needs hints first');
select lives_ok($$ select public.reserve_ai_message('00000000-0000-0000-0000-0000000000b1', 'lesson', (select v::uuid from ids where k = 'lesson'), 'hint', 0.1) $$,
  'a Premium member gets a hint');
select lives_ok($$ select public.reserve_ai_message('00000000-0000-0000-0000-0000000000b1', 'lesson', (select v::uuid from ids where k = 'lesson'), 'hint', 0.1) $$,
  'and another');
select lives_ok($$ select public.reserve_ai_message('00000000-0000-0000-0000-0000000000b1', 'lesson', (select v::uuid from ids where k = 'lesson'), 'answer', 0.1) $$,
  'then the full answer');
update public.game_settings set value = '3' where key = 'ai.daily_messages';
select throws_ok($$ select public.reserve_ai_message('00000000-0000-0000-0000-0000000000b1', 'lesson', gen_random_uuid(), 'hint', 0.1) $$,
  'P0001', 'daily_limit', 'the daily limit stops the next message');
update public.game_settings set value = '30' where key = 'ai.daily_messages';
update public.game_settings set value = '0' where key = 'ai.monthly_budget_cents';
select throws_ok($$ select public.reserve_ai_message('00000000-0000-0000-0000-0000000000b1', 'lesson', gen_random_uuid(), 'hint', 0.1) $$,
  'P0001', 'site_budget_reached', 'the site-wide monthly budget stops everyone');
update public.game_settings set value = '5000' where key = 'ai.monthly_budget_cents';
insert into public.hackathons (id, slug, title, organizer_name, registration_opens_at, registration_closes_at, submission_deadline, status)
values ('00000000-0000-0000-0000-0000000000c9', 'tutor-test-sprint', 'Tutor test', 'Org', now(), now() + interval '1 day', now() + interval '2 days', 'published');
select throws_ok($$ select public.reserve_ai_message('00000000-0000-0000-0000-0000000000b1', 'project', '00000000-0000-0000-0000-0000000000c9', 'hint', 0.1) $$,
  '42501', 'tutor_off_for_hackathons', 'the tutor is off for hackathon work');
reset role;
select is((select count(*)::int from public.ai_usage where user_id = '00000000-0000-0000-0000-0000000000b1'), 3,
  'refused requests leave no usage');
select throws_ok($$ update public.ai_usage set cost_cents = 0 $$, null, null, 'usage history cannot be edited');

-- Certificates --------------------------------------------------------------------------------
insert into public.projects (id, slug, title, summary, brief_md, kind, team_allowed, status)
select '00000000-0000-0000-0000-0000000000d1', 'cert-test-project', 'Certificate test project', '', '', 'guided', false, 'published'
 where not exists (select 1 from public.projects where id = '00000000-0000-0000-0000-0000000000d1');
set local role service_role;
select throws_ok($$ select public.issue_certificate('00000000-0000-0000-0000-0000000000b1', 'project', '00000000-0000-0000-0000-0000000000d1') $$,
  'P0001', 'not_completed', 'no certificate for unfinished work');
reset role;
insert into public.project_completions (user_id, project_id) values ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000d1');
set local role service_role;
insert into ids values ('code', public.issue_certificate('00000000-0000-0000-0000-0000000000b1', 'project', '00000000-0000-0000-0000-0000000000d1'));
select matches((select v from ids where k = 'code'), '^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$', 'a verified project earns a certificate code');
select is(public.issue_certificate('00000000-0000-0000-0000-0000000000b1', 'project', '00000000-0000-0000-0000-0000000000d1'),
  (select v from ids where k = 'code'), 'claiming again returns the same certificate');
reset role;
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select is((select title from public.verify_certificate((select v from ids where k = 'code'))), 'Certificate test project',
  'anyone with the code can verify it');
select is((select revoked from public.verify_certificate(lower((select v from ids where k = 'code')))), false, 'codes are not case-sensitive');
select is_empty($$ select * from public.verify_certificate('AAAA-BBBB-CCCC') $$, 'an unknown code shows nothing');
select throws_ok($$ select 1 from public.certificates $$, '42501', null, 'the certificate table itself is not public');
reset role;
set local role service_role;
select throws_ok($$ select public.revoke_certificate('00000000-0000-0000-0000-0000000000b2', (select v from ids where k = 'code'), 'no') $$,
  '42501', 'not_allowed', 'only admins revoke');
select lives_ok($$ select public.revoke_certificate('00000000-0000-0000-0000-0000000000b4', (select v from ids where k = 'code'), 'Copied work') $$,
  'an admin revokes it');
reset role;
set local role anon;
select is((select revoked_reason from public.verify_certificate((select v from ids where k = 'code'))), 'Copied work',
  'the public page then says it was revoked, and why');
reset role;

select * from finish();
rollback;
