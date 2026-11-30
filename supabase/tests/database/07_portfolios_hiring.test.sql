-- pgTAP: portfolios and hiring. Private profiles never appear in search or by
-- link, minors can never be listed, contact details stay hidden until that
-- client's request is accepted, blocks cut both ways, reviews need a finished
-- job, and moderation works.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(87);

-- People ------------------------------------------------------------------------------
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000f1', 'ada@example.test'),     -- adult learner, portfolio on
  ('00000000-0000-0000-0000-0000000000f2', 'pat@example.test'),     -- adult learner, portfolio off
  ('00000000-0000-0000-0000-0000000000f3', 'kim@example.test'),     -- 16 years old
  ('00000000-0000-0000-0000-0000000000f4', 'corp@example.test'),    -- client
  ('00000000-0000-0000-0000-0000000000f5', 'corp2@example.test'),   -- second client
  ('00000000-0000-0000-0000-0000000000f6', 'mod@example.test'),     -- admin
  ('00000000-0000-0000-0000-0000000000f7', 'leo@example.test');     -- adult learner (another viewer)
insert into public.profile_private (user_id, date_of_birth)
  select id, case when email = 'kim@example.test' then (current_date - interval '16 years')::date else '1990-01-01' end
    from auth.users where id::text like '00000000-0000-0000-0000-0000000000f_'
  on conflict (user_id) do update set date_of_birth = excluded.date_of_birth;
update public.profiles set onboarded_at = now(), username = split_part((select email from auth.users u where u.id = profiles.id), '@', 1)
 where id::text like '00000000-0000-0000-0000-0000000000f_';
update public.profiles set account_type = 'client'
 where id in ('00000000-0000-0000-0000-0000000000f4', '00000000-0000-0000-0000-0000000000f5');
insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-0000000000f6', 'admin');
insert into public.client_profiles (user_id, company_name) values ('00000000-0000-0000-0000-0000000000f4', 'Acme Data');

create temp table ids (k text primary key, v uuid);
grant all on ids to public;   -- test bookkeeping only

-- Owners build their portfolio through RLS ------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f1","role":"authenticated"}';
select lives_ok($$ insert into public.portfolios (user_id, is_public, headline, about, city, country, job_status, location_visibility, job_status_visibility)
  values ('00000000-0000-0000-0000-0000000000f1', true, 'Data analyst', 'I clean data.', 'Lahore', 'Pakistan',
          'unemployed_looking', 'public', 'clients') $$, 'an adult learner switches their portfolio on');
select lives_ok($$ insert into public.portfolio_contacts (user_id, email, phone)
  values ('00000000-0000-0000-0000-0000000000f1', 'ada.work@example.test', '+92 300 0000000') $$, 'and saves contact details');
select lives_ok($$ insert into public.portfolio_items (user_id, title, url) values
  ('00000000-0000-0000-0000-0000000000f1', 'Sales dashboard', 'https://github.com/ada/sales') $$, 'and adds a project');
select lives_ok($$ insert into public.qualifications (user_id, title, institution, year) values
  ('00000000-0000-0000-0000-0000000000f1', 'BSc Statistics', 'City University', 2020) $$, 'and a qualification');
select throws_ok($$ update public.portfolios set hidden_by_admin = false where user_id = '00000000-0000-0000-0000-0000000000f1' $$,
  '42501', null, 'the admin flag cannot be written from the browser');
select throws_ok($$ insert into public.portfolio_items (user_id, title) values ('00000000-0000-0000-0000-0000000000f2', 'Not mine') $$,
  '42501', null, 'nobody adds items to someone else''s portfolio');
select throws_ok($$ insert into public.portfolio_files (user_id, storage_path, file_name, mime_type, size_bytes)
  values ('00000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0000-0000000000f1/x.pdf', 'x.pdf', 'application/pdf', 10) $$,
  '42501', null, 'file rows are written by the server only');

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f2","role":"authenticated"}';
select lives_ok($$ insert into public.portfolios (user_id, is_public, headline) values ('00000000-0000-0000-0000-0000000000f2', false, 'Private Pat') $$,
  'another learner keeps their portfolio private');
select lives_ok($$ insert into public.portfolio_contacts (user_id, email) values ('00000000-0000-0000-0000-0000000000f2', 'pat@example.test') $$,
  'with contact details saved');

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f3","role":"authenticated"}';
select throws_ok($$ insert into public.portfolios (user_id, is_public) values ('00000000-0000-0000-0000-0000000000f3', true) $$,
  '23514', 'portfolio_adults_only', 'a 16-year-old cannot switch a portfolio on');
select lives_ok($$ insert into public.portfolios (user_id, is_public, headline) values ('00000000-0000-0000-0000-0000000000f3', false, 'Young coder') $$,
  'but can keep a private one');
reset role;
-- Even if the row were forced on, a minor is never listed.
update public.portfolios set is_public = false where user_id = '00000000-0000-0000-0000-0000000000f3';
alter table public.portfolios disable trigger portfolios_guard;
update public.portfolios set is_public = true where user_id = '00000000-0000-0000-0000-0000000000f3';
alter table public.portfolios enable trigger portfolios_guard;
select ok(not private.portfolio_listed('00000000-0000-0000-0000-0000000000f3'), 'a minor is never listed, whatever the switch says');
select ok(private.portfolio_listed('00000000-0000-0000-0000-0000000000f1'), 'an adult''s switched-on portfolio is listed');
select ok(not private.portfolio_listed('00000000-0000-0000-0000-0000000000f2'), 'a switched-off portfolio is not listed');

-- Nobody else reads portfolio tables directly ---------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f4","role":"authenticated"}';
select is_empty($$ select 1 from public.portfolios where user_id <> '00000000-0000-0000-0000-0000000000f4' $$,
  'a client cannot read other people''s portfolio rows');
select is_empty($$ select 1 from public.portfolio_contacts $$, 'nor anyone''s contact details');
select is_empty($$ select 1 from public.profiles where id <> '00000000-0000-0000-0000-0000000000f4' $$, 'nor other profiles');
reset role;
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select throws_ok($$ select 1 from public.portfolio_contacts $$, '42501', null, 'signed-out visitors cannot touch contact details');
reset role;

-- Done when, part 1: private profiles never appear in search or by direct link -------------
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select ok(public.public_portfolio('ada') is not null, 'a visitor opens a switched-on portfolio');
select ok(public.public_portfolio('pat') is null, 'a visitor gets nothing for a private portfolio');
select ok(public.public_portfolio('kim') is null, 'a visitor gets nothing for a minor');
select ok(public.public_portfolio('nobody_here') is null, 'or for an unknown name');
select is(public.public_portfolio('ada') -> 'job_status', 'null'::jsonb, 'clients-only fields are hidden from visitors');
select is(public.public_portfolio('ada') -> 'location' ->> 'city', 'Lahore', 'public fields are shown');
select ok(public.public_portfolio('ada')::text not like '%ada.work@example.test%', 'the portfolio never contains contact details');
select throws_ok($$ select * from public.search_talent() $$, '42501', null, 'visitors cannot search');
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f4","role":"authenticated"}';
select is((select array_agg(username order by username) from public.search_talent()), array['ada'],
  'a client''s search lists only the switched-on adult portfolio');
select is(public.public_portfolio('ada') ->> 'job_status', 'unemployed_looking', 'clients see clients-only fields');
select ok(public.public_portfolio('pat') is null, 'a client gets nothing for a private portfolio by link');
select is((select count(*)::int from public.search_talent(p_job_status => 'employed_open')), 0, 'job status filter works');
select is((select count(*)::int from public.search_talent(p_country => 'pakistan')), 1, 'country filter ignores case');
select is((select count(*)::int from public.search_talent(p_query => 'analyst')), 1, 'text search finds the headline');
select is((select count(*)::int from public.search_talent(p_verified_only => true)), 0, 'verified-only filter works');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f7","role":"authenticated"}';
select throws_ok($$ select * from public.search_talent() $$, '42501', 'clients_only', 'learners cannot search talent');
reset role;

-- Hire requests and contact details --------------------------------------------------------
set local role service_role;
select throws_ok($$ select public.send_hire_request('00000000-0000-0000-0000-0000000000f7', 'ada', 'Help needed', 'Please help with my data project.') $$,
  '42501', 'clients_only', 'a learner cannot send hire requests');
select throws_ok($$ select public.send_hire_request('00000000-0000-0000-0000-0000000000f4', 'pat', 'Help needed', 'Please help with my data project.') $$,
  'P0002', 'profile_not_found', 'nobody can send a request to a private profile');
select throws_ok($$ select public.send_hire_request('00000000-0000-0000-0000-0000000000f4', 'kim', 'Help needed', 'Please help with my data project.') $$,
  'P0002', 'profile_not_found', 'nor to a minor');
insert into ids values ('r1', public.send_hire_request('00000000-0000-0000-0000-0000000000f4', 'ada', 'Sales analysis', 'We need a three-week sales analysis.'));
select throws_ok($$ select public.send_hire_request('00000000-0000-0000-0000-0000000000f4', 'ada', 'Again', 'Second request while one is pending.') $$,
  'P0001', 'request_pending', 'one pending request per client and learner');
insert into ids values ('r2', public.send_hire_request('00000000-0000-0000-0000-0000000000f5', 'ada', 'Dashboard work', 'Another company wants a dashboard.'));
reset role;
select is((select count(*)::int from public.notifications where user_id = '00000000-0000-0000-0000-0000000000f1' and kind = 'hire_request'), 2,
  'the learner is notified of each request');

-- Done when, part 2: contact details stay hidden until the request is accepted
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f4","role":"authenticated"}';
select is_empty($$ select * from public.hire_request_contact((select v from ids where k = 'r1')) $$,
  'before acceptance the client gets no contact details');
reset role;
set local role service_role;
select throws_ok($$ select public.respond_hire_request('00000000-0000-0000-0000-0000000000f7', (select v from ids where k = 'r1'), true) $$,
  'P0002', 'request_not_found', 'only the learner it was sent to can answer');
select lives_ok($$ select public.respond_hire_request('00000000-0000-0000-0000-0000000000f1', (select v from ids where k = 'r1'), true) $$,
  'the learner accepts the first request');
select lives_ok($$ select public.respond_hire_request('00000000-0000-0000-0000-0000000000f1', (select v from ids where k = 'r2'), false) $$,
  'and declines the second');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f4","role":"authenticated"}';
select results_eq($$ select email, phone from public.hire_request_contact((select v from ids where k = 'r1')) $$,
  $$ values ('ada.work@example.test'::text, '+92 300 0000000'::text) $$, 'after acceptance that client sees the contact details');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f5","role":"authenticated"}';
select is_empty($$ select * from public.hire_request_contact((select v from ids where k = 'r2')) $$,
  'a declined client never sees them');
select is_empty($$ select * from public.hire_request_contact((select v from ids where k = 'r1')) $$,
  'nor through another client''s accepted request');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f7","role":"authenticated"}';
select is_empty($$ select * from public.hire_requests $$, 'outsiders cannot read requests');
reset role;
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select throws_ok($$ select * from public.hire_request_contact((select v from ids where k = 'r1')) $$, '42501', null,
  'signed-out visitors cannot call the contact function');
reset role;

-- Reviews ----------------------------------------------------------------------------------
set local role service_role;
select throws_ok($$ select public.leave_review('00000000-0000-0000-0000-0000000000f4', (select v from ids where k = 'r1'), 5, 'Great') $$,
  'P0001', 'job_not_finished', 'no review before the job is finished');
select lives_ok($$ select public.complete_hire_request('00000000-0000-0000-0000-0000000000f1', (select v from ids where k = 'r1')) $$,
  'the learner marks the job finished');
select throws_ok($$ select public.leave_review('00000000-0000-0000-0000-0000000000f5', (select v from ids where k = 'r1'), 1, 'Bad') $$,
  'P0002', 'request_not_found', 'another client cannot review it');
select throws_ok($$ select public.leave_review('00000000-0000-0000-0000-0000000000f4', (select v from ids where k = 'r1'), 6, 'Too many stars') $$,
  '22023', 'invalid_rating', 'ratings go from 1 to 5');
insert into ids values ('rev', public.leave_review('00000000-0000-0000-0000-0000000000f4', (select v from ids where k = 'r1'), 4, 'Clear work, on time.'));
select throws_ok($$ select public.leave_review('00000000-0000-0000-0000-0000000000f4', (select v from ids where k = 'r1'), 5, 'Again') $$,
  'P0001', 'already_reviewed', 'one review per request');
select throws_ok($$ select public.leave_review('00000000-0000-0000-0000-0000000000f5', (select v from ids where k = 'r2'), 1, 'Never worked together') $$,
  'P0001', 'job_not_finished', 'a declined request cannot be reviewed');
select lives_ok($$ select public.reply_to_review('00000000-0000-0000-0000-0000000000f1', (select v from ids where k = 'rev'), 'Thank you!') $$,
  'the learner replies once');
select throws_ok($$ select public.reply_to_review('00000000-0000-0000-0000-0000000000f1', (select v from ids where k = 'rev'), 'Again') $$,
  'P0001', 'cannot_reply', 'and only once');
reset role;
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select is(public.public_portfolio('ada') -> 'rating', '{"average": 4.0, "count": 1}'::jsonb, 'the average rating shows on the portfolio');
select is(public.public_portfolio('ada') -> 'reviews' -> 0 ->> 'client', 'Acme Data', 'reviews show the company name');
reset role;

-- Blocks -----------------------------------------------------------------------------------
set local role service_role;
insert into ids values ('r3', public.send_hire_request('00000000-0000-0000-0000-0000000000f5', 'ada', 'Follow-up', 'A second request after the decline.'));
select lives_ok($$ select public.block_user('00000000-0000-0000-0000-0000000000f1', 'corp2') $$, 'the learner blocks a client');
select is((select status::text from public.hire_requests where id = (select v from ids where k = 'r3')), 'declined',
  'blocking ends open requests between them');
select throws_ok($$ select public.send_hire_request('00000000-0000-0000-0000-0000000000f5', 'ada', 'Blocked', 'Trying again after being blocked.') $$,
  'P0002', 'profile_not_found', 'a blocked client cannot send requests');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f5","role":"authenticated"}';
select ok(public.public_portfolio('ada') is null, 'a blocked client cannot open the portfolio');
select is_empty($$ select * from public.search_talent() $$, 'or find it in search');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f4","role":"authenticated"}';
select is_empty($$ select * from public.blocks $$, 'nobody else sees who blocked whom');
reset role;
-- A block after acceptance hides contact details again.
set local role service_role;
select lives_ok($$ select public.block_user('00000000-0000-0000-0000-0000000000f4', 'ada') $$, 'the first client blocks the learner');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f4","role":"authenticated"}';
select is_empty($$ select * from public.hire_request_contact((select v from ids where k = 'r1')) $$,
  'contact details disappear once either side blocks');
reset role;
set local role service_role;
select lives_ok($$ select public.unblock_user('00000000-0000-0000-0000-0000000000f4', '00000000-0000-0000-0000-0000000000f1') $$, 'and unblocks');
reset role;

-- Reports and moderation -------------------------------------------------------------------
set local role service_role;
select throws_ok($$ select public.file_report('00000000-0000-0000-0000-0000000000f7', 'profile', '00000000-0000-0000-0000-0000000000f2', 'spam', '') $$,
  'P0002', 'target_not_found', 'a private profile cannot be reported (or found) by others');
insert into ids values ('rep', public.file_report('00000000-0000-0000-0000-0000000000f7', 'profile', '00000000-0000-0000-0000-0000000000f1', 'fake', 'Copied projects'));
select ok((select v from ids where k = 'rep') is not null, 'a visible profile can be reported');
select is((select count(*)::int from public.notifications where user_id = '00000000-0000-0000-0000-0000000000f6' and kind = 'report'), 1,
  'admins are notified');
select throws_ok($$ select public.moderate('00000000-0000-0000-0000-0000000000f7', 'hide_portfolio', '00000000-0000-0000-0000-0000000000f1', 'no') $$,
  '42501', 'not_allowed', 'only admins moderate');
select lives_ok($$ select public.moderate('00000000-0000-0000-0000-0000000000f6', 'hide_portfolio', '00000000-0000-0000-0000-0000000000f1',
  'Under review', (select v from ids where k = 'rep')) $$, 'an admin hides the portfolio and closes the report');
reset role;
select is((select status::text from public.reports where id = (select v from ids where k = 'rep')), 'actioned', 'the report is closed');
select ok(exists (select 1 from public.audit_log where action = 'moderation.hide_portfolio'), 'the action is audit-logged');
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f4","role":"authenticated"}';
select ok(public.public_portfolio('ada') is null, 'a hidden portfolio disappears from links');
select is_empty($$ select * from public.search_talent() $$, 'and from search');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f1","role":"authenticated"}';
select ok((public.public_portfolio('ada') ->> 'hidden_by_admin')::boolean, 'its owner still sees it, marked as hidden');
reset role;
set local role service_role;
select lives_ok($$ select public.moderate('00000000-0000-0000-0000-0000000000f6', 'show_portfolio', '00000000-0000-0000-0000-0000000000f1', '') $$,
  'the admin shows it again');
select lives_ok($$ select public.moderate('00000000-0000-0000-0000-0000000000f6', 'hide_review', (select v from ids where k = 'rev'), 'Off-topic') $$,
  'an admin hides a review');
select lives_ok($$ select public.moderate('00000000-0000-0000-0000-0000000000f6', 'suspend_hiring', '00000000-0000-0000-0000-0000000000f4', 'Spam') $$,
  'and suspends a client from hiring');
select throws_ok($$ select public.send_hire_request('00000000-0000-0000-0000-0000000000f4', 'ada', 'Suspended', 'A suspended client tries again.') $$,
  '42501', 'clients_only', 'a suspended client cannot send requests');
reset role;
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select is(public.public_portfolio('ada') -> 'rating', '{"average": null, "count": 0}'::jsonb, 'hidden reviews do not count');
reset role;

-- Notifications ----------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f7","role":"authenticated"}';
select is_empty($$ select 1 from public.notifications where user_id <> '00000000-0000-0000-0000-0000000000f7' $$,
  'people read only their own notifications');
select throws_ok($$ insert into public.notifications (user_id, kind, title) values ('00000000-0000-0000-0000-0000000000f1', 'x', 'Fake') $$,
  '42501', null, 'notifications cannot be forged from the browser');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f1","role":"authenticated"}';
select ok(public.mark_notifications_read() >= 2, 'the owner marks their notifications read');
select is((select count(*)::int from public.notifications where read_at is null), 0, 'none left unread');
reset role;
select ok(exists (select 1 from public.notifications where user_id = '00000000-0000-0000-0000-0000000000f6' and read_at is null),
  'marking read never touches other people''s notifications');

select * from finish();
rollback;
