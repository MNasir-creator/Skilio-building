-- pgTAP: business leads. Premium only; listed = approved, not expired, not
-- removed or on hold; monthly view limit; every view logged; the log is
-- append-only and private; a public removal request hides a matching lead.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(51);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000d1', 'leadbuyer@example.test'),
  ('00000000-0000-0000-0000-0000000000d2', 'leadfree@example.test'),
  ('00000000-0000-0000-0000-0000000000d3', 'leadadmin@example.test');
insert into public.profile_private (user_id, date_of_birth)
  select id, '1990-01-01' from auth.users where id::text like '00000000-0000-0000-0000-0000000000d_' on conflict do nothing;
update public.profiles set onboarded_at = now(), username = split_part((select email from auth.users u where u.id = profiles.id), '@', 1)
 where id::text like '00000000-0000-0000-0000-0000000000d_';
insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-0000000000d3', 'admin');
insert into public.subscriptions (user_id, provider, provider_subscription_id, plan, status, current_period_end, last_event_at)
values ('00000000-0000-0000-0000-0000000000d1', 'mock', 'sub_leads', 'monthly', 'active', now() + interval '20 days', now());
delete from public.lead_listings;   -- only this test's leads

create temp table ids (k text primary key, v uuid);
grant all on ids to public;   -- test bookkeeping only

-- Admins add and review ---------------------------------------------------------------------
set local role service_role;
select throws_ok($$ select public.save_lead('00000000-0000-0000-0000-0000000000d2', null, '{}') $$, '42501', 'not_allowed',
  'only admins add leads');
select throws_ok($$ select public.save_lead('00000000-0000-0000-0000-0000000000d3', null, jsonb_build_object(
  'business_name', 'No Basis Ltd', 'industry', 'Retail', 'country', 'Spain', 'contact_email', 'a@nobasis.example',
  'checked_on', current_date, 'expires_on', current_date + 30)) $$, null, null,
  'a lead without source and lawful basis is refused');
insert into ids values ('a', public.save_lead('00000000-0000-0000-0000-0000000000d3', null, jsonb_build_object(
  'business_name', 'Acme Bakery', 'industry', 'Food', 'city', 'Lisbon', 'country', 'Portugal', 'website', 'https://www.acme-bakery.example',
  'contact_email', 'Owner@Acme-Bakery.example', 'source', 'Signed partner form', 'lawful_basis', 'consent',
  'basis_details', 'Owner opted in on 2026-11-01', 'checked_on', current_date, 'expires_on', current_date + 90)));
insert into ids values ('b', public.save_lead('00000000-0000-0000-0000-0000000000d3', null, jsonb_build_object(
  'business_name', 'Beta Clinics', 'industry', 'Health', 'country', 'UK', 'contact_phone', '+44 20 0000 0000',
  'source', 'Data licence #12', 'lawful_basis', 'contract', 'basis_details', 'Licence allows resale to members',
  'checked_on', current_date - 10, 'expires_on', current_date + 30)));
insert into ids values ('old', public.save_lead('00000000-0000-0000-0000-0000000000d3', null, jsonb_build_object(
  'business_name', 'Gamma Old', 'industry', 'Food', 'country', 'Portugal', 'contact_email', 'x@gamma.example',
  'source', 'Old form', 'lawful_basis', 'consent', 'basis_details', 'Expired consent',
  'checked_on', current_date - 400, 'expires_on', current_date - 1)));
select is((select review::text from public.lead_listings where id = (select v from ids where k = 'a')), 'pending',
  'new leads wait for review');
select lives_ok($$ select public.review_lead('00000000-0000-0000-0000-0000000000d3', (select v from ids where k = 'a'), true) $$, 'an admin approves');
select lives_ok($$ select public.review_lead('00000000-0000-0000-0000-0000000000d3', (select v from ids where k = 'old'), true) $$, 'and approves an expired one');
reset role;

-- Premium only ---------------------------------------------------------------------------------
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select throws_ok($$ select * from public.lead_search() $$, '42501', null, 'visitors cannot search leads');
select throws_ok($$ select * from public.view_lead((select v from ids where k = 'a')) $$, '42501', null, 'or view one');
select throws_ok($$ select 1 from public.lead_listings $$, '42501', null, 'or read the table');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000d2","role":"authenticated"}';
select throws_ok($$ select * from public.lead_search() $$, '42501', 'premium_required', 'free members cannot search leads');
select throws_ok($$ select * from public.view_lead((select v from ids where k = 'a')) $$, '42501', 'premium_required', 'or view one');
select throws_ok($$ select * from public.lead_filters() $$, '42501', 'premium_required', 'or list the filters');
select throws_ok($$ select 1 from public.lead_listings $$, '42501', null, 'or read the table directly');
select throws_ok($$ insert into public.lead_listings (business_name, industry, country, source, lawful_basis, basis_details, checked_on, expires_on, website)
  values ('Forged', 'X', 'Y', 'none', 'consent', 'none', current_date, current_date + 1, 'https://f.example') $$, '42501', null,
  'or add leads');

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000d1","role":"authenticated"}';
select is((select array_agg(business_name order by business_name) from public.lead_search()), array['Acme Bakery'],
  'Premium members see only approved, unexpired leads');
select ok((select pg_get_function_result('public.lead_search(text, text, text, text, integer, integer)'::regprocedure))
  !~ '(contact_email|contact_phone|contact_name|website text)', 'search results carry no contact details');
select is((select count(*)::int from public.lead_search(p_industry => 'food')), 1, 'industry filter ignores case');
select is((select count(*)::int from public.lead_search(p_country => 'Spain')), 0, 'country filter works');
select is((select contact_email from public.view_lead((select v from ids where k = 'a'))), 'owner@acme-bakery.example',
  'viewing a lead shows its contact details');
select throws_ok($$ select * from public.view_lead((select v from ids where k = 'b')) $$, 'P0002', 'lead_not_found',
  'an unreviewed lead cannot be viewed');
select throws_ok($$ select * from public.view_lead((select v from ids where k = 'old')) $$, 'P0002', 'lead_not_found',
  'an expired lead is hidden automatically');
select is((select used from public.lead_quota()), 1, 'one view used this month');
select lives_ok($$ select * from public.view_lead((select v from ids where k = 'a')) $$, 'viewing the same lead again');
select is((select used from public.lead_quota()), 1, 'does not use another view');
select throws_ok($$ select 1 from public.lead_access_log $$, '42501', null, 'members cannot read the access log');
reset role;
select is((select count(*)::int from public.lead_access_log where user_id = '00000000-0000-0000-0000-0000000000d1'), 2,
  'every view is logged');
select throws_ok($$ update public.lead_access_log set counted = false $$, null, null, 'the log cannot be edited');

-- The monthly limit ----------------------------------------------------------------------------
set local role service_role;
select lives_ok($$ select public.review_lead('00000000-0000-0000-0000-0000000000d3', (select v from ids where k = 'b'), true) $$,
  'a second lead is approved');
reset role;
update public.game_settings set value = '1' where key = 'leads.monthly_views';
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000d1","role":"authenticated"}';
select throws_ok($$ select * from public.view_lead((select v from ids where k = 'b')) $$, 'P0001', 'view_limit',
  'past the monthly limit a new lead cannot be opened');
select lives_ok($$ select * from public.view_lead((select v from ids where k = 'a')) $$, 'but leads already opened still can');
reset role;
update public.game_settings set value = '50' where key = 'leads.monthly_views';
select is((select count(*)::int from public.lead_access_log where user_id = '00000000-0000-0000-0000-0000000000d1'), 3,
  'refused views are not logged as views');

-- Premium ending ends access --------------------------------------------------------------------
update public.subscriptions set status = 'expired' where provider_subscription_id = 'sub_leads';
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000d1","role":"authenticated"}';
select throws_ok($$ select * from public.lead_search() $$, '42501', 'premium_required', 'an expired subscription loses access');
reset role;
update public.subscriptions set status = 'active' where provider_subscription_id = 'sub_leads';

-- Removal requests --------------------------------------------------------------------------------
set local role service_role;
select lives_ok($$ select public.request_lead_removal('A Owner', 'owner@ACME-bakery.example', 'Acme', '', 'Please remove us') $$,
  'anyone can ask for removal (the server calls this for the public form)');
reset role;
select ok((select on_hold from public.lead_listings where id = (select v from ids where k = 'a')), 'a matching lead is put on hold');
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000d1","role":"authenticated"}';
select is((select array_agg(business_name) from public.lead_search()), array['Beta Clinics'], 'and disappears from search at once');
select throws_ok($$ select * from public.view_lead((select v from ids where k = 'a')) $$, 'P0002', 'lead_not_found',
  'and cannot be opened');
select throws_ok($$ select 1 from public.lead_removal_requests $$, '42501', null, 'members cannot read removal requests');
reset role;
select ok((select due_at from public.lead_removal_requests where requester_email = 'owner@acme-bakery.example') between now() + interval '6 days' and now() + interval '8 days',
  'the request is due within the set time');
select ok(exists (select 1 from public.notifications where user_id = '00000000-0000-0000-0000-0000000000d3' and kind = 'lead_removal'),
  'admins are notified');
set local role service_role;
select lives_ok($$ select public.request_lead_removal('Web Owner', 'someone@else.example', '', 'https://beta-clinics.example/contact', '') $$,
  'a request that matches nothing is still accepted');
select is((select matched_lead_ids from public.lead_removal_requests where requester_email = 'someone@else.example'), '{}'::uuid[],
  'and holds nothing');
select throws_ok($$ select public.process_removal('00000000-0000-0000-0000-0000000000d2', (select id from public.lead_removal_requests where requester_email = 'owner@acme-bakery.example'), true, '') $$,
  '42501', 'not_allowed', 'only admins process requests');
select lives_ok($$ select public.process_removal('00000000-0000-0000-0000-0000000000d3', (select id from public.lead_removal_requests where requester_email = 'owner@acme-bakery.example'), true, 'Removed') $$,
  'an admin confirms the removal');
reset role;
select ok((select removed_at is not null from public.lead_listings where id = (select v from ids where k = 'a')), 'the lead is removed for good');

-- Website matching and restore
set local role service_role;
select lives_ok($$ select public.request_lead_removal('B Owner', 'b@other.example', 'Beta', 'https://www.beta.example', '') $$,
  'a request by website');
select public.save_lead('00000000-0000-0000-0000-0000000000d3', (select v from ids where k = 'b'), jsonb_build_object(
  'business_name', 'Beta Clinics', 'industry', 'Health', 'country', 'UK', 'website', 'https://beta.example/home',
  'contact_phone', '+44 20 0000 0000', 'source', 'Data licence #12', 'lawful_basis', 'contract',
  'basis_details', 'Licence allows resale to members', 'checked_on', current_date - 10, 'expires_on', current_date + 30));
select is((select review::text from public.lead_listings where id = (select v from ids where k = 'b')), 'pending',
  'editing a lead sends it back to review');
select lives_ok($$ select public.attach_removal('00000000-0000-0000-0000-0000000000d3', (select id from public.lead_removal_requests where requester_email = 'b@other.example'), (select v from ids where k = 'b')) $$,
  'an admin can attach a request to a lead the match missed');
select ok((select on_hold from public.lead_listings where id = (select v from ids where k = 'b')), 'which puts it on hold');
select lives_ok($$ select public.process_removal('00000000-0000-0000-0000-0000000000d3', (select id from public.lead_removal_requests where requester_email = 'b@other.example'), false, 'Not the owner') $$,
  'an admin rejects a request');
reset role;
select ok(not (select on_hold from public.lead_listings where id = (select v from ids where k = 'b')), 'and the lead comes back');
select is(private.web_host('https://WWW.Example.com:8443/a/b'), 'example.com', 'websites are compared by host');
select ok(exists (select 1 from public.audit_log where action = 'lead.removal_done'), 'removals are audit-logged');

select * from finish();
rollback;
