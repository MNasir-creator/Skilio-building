-- pgTAP: a whole hackathon from creation to medals, with every deadline,
-- conflict and privacy rule checked in the database.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(73);

-- People ------------------------------------------------------------------------------
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000e1', 'company@example.test'),
  ('00000000-0000-0000-0000-0000000000e2', 'admin@example.test'),
  ('00000000-0000-0000-0000-0000000000e3', 'judge1@example.test'),
  ('00000000-0000-0000-0000-0000000000e4', 'judge2@example.test'),
  ('00000000-0000-0000-0000-0000000000e5', 'alice@example.test'),
  ('00000000-0000-0000-0000-0000000000e6', 'bob@example.test'),
  ('00000000-0000-0000-0000-0000000000e7', 'teamowner@example.test'),
  ('00000000-0000-0000-0000-0000000000e8', 'teammate@example.test'),
  ('00000000-0000-0000-0000-0000000000e9', 'outsider@example.test');
insert into public.profile_private (user_id, date_of_birth)
  select id, '1990-01-01' from auth.users where email like '%@example.test' and id::text like '%00e_'
  on conflict do nothing;
update public.profiles set onboarded_at = now(), username = 'hk_' || right(id::text, 2)
 where id::text like '00000000-0000-0000-0000-0000000000e_';
update public.profiles set account_type = 'client' where id = '00000000-0000-0000-0000-0000000000e1';
insert into public.user_roles (user_id, role) values
  ('00000000-0000-0000-0000-0000000000e2', 'admin'),
  ('00000000-0000-0000-0000-0000000000e3', 'judge'),
  ('00000000-0000-0000-0000-0000000000e4', 'judge');

create temp table ids (k text primary key, v uuid);
grant all on ids to public;   -- test bookkeeping only

-- Creating and approving ----------------------------------------------------------------
set local role service_role;
select throws_ok($$ select public.create_hackathon('00000000-0000-0000-0000-0000000000e9', '{}') $$,
  '42501', 'not_an_organizer', 'a learner account cannot create a hackathon');
insert into ids values ('h', public.create_hackathon('00000000-0000-0000-0000-0000000000e1', jsonb_build_object(
  'slug', 'data-sprint', 'title', 'Data Sprint', 'organizer_name', 'Acme Analytics',
  'registration_opens_at', now() - interval '1 hour', 'registration_closes_at', now() + interval '1 hour',
  'submission_deadline', now() + interval '2 hours', 'allow_solo', true, 'min_team_size', 1, 'max_team_size', 4)));
reset role;
select is((select status::text from public.hackathons where id = (select v from ids where k = 'h')), 'pending_review',
  'a company''s event waits for admin approval');

set local role anon;
select is_empty($$ select 1 from public.hackathons where slug = 'data-sprint' $$, 'the public cannot see it yet');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1","role":"authenticated"}';
select ok(exists(select 1 from public.hackathons where slug = 'data-sprint'), 'the company sees its own event');
reset role;

set local role service_role;
select throws_ok($$ select public.set_hackathon_status('00000000-0000-0000-0000-0000000000e1', (select v from ids where k = 'h'), 'published') $$,
  '42501', 'admin_approval_needed', 'a company cannot publish its own event');
select throws_ok($$ select public.set_hackathon_status('00000000-0000-0000-0000-0000000000e2', (select v from ids where k = 'h'), 'published') $$,
  'P0001', 'needs_criteria', 'an event needs a rubric before publishing');
select lives_ok($$ select public.set_hackathon_criteria('00000000-0000-0000-0000-0000000000e1', (select v from ids where k = 'h'),
  '[{"title": "Impact", "weight": 1}, {"title": "Code quality", "weight": 1}]') $$, 'the company sets the rubric');
select throws_ok($$ select public.set_hackathon_criteria('00000000-0000-0000-0000-0000000000e9', (select v from ids where k = 'h'), '[{"title": "x"}]') $$,
  '42501', 'not_allowed', 'outsiders cannot change the rubric');
select lives_ok($$ select public.set_hackathon_status('00000000-0000-0000-0000-0000000000e2', (select v from ids where k = 'h'), 'published') $$,
  'an admin approves and publishes it');
select lives_ok($$ select public.post_announcement('00000000-0000-0000-0000-0000000000e1', (select v from ids where k = 'h'),
  'Kick-off at 10:00', 'See you there') $$, 'the company posts an announcement');
select throws_ok($$ select public.post_announcement('00000000-0000-0000-0000-0000000000e9', (select v from ids where k = 'h'), 'Fake', '') $$,
  '42501', 'not_allowed', 'outsiders cannot post announcements');
reset role;

set local role anon;
select ok(exists(select 1 from public.hackathons where slug = 'data-sprint'), 'the public sees the approved event');
select is((select count(*)::int from public.hackathon_announcements
            where hackathon_id = (select id from public.hackathons where slug = 'data-sprint')), 1, 'and its announcements');
select is((select count(*)::int from public.hackathon_criteria
            where hackathon_id = (select id from public.hackathons where slug = 'data-sprint')), 2, 'and its rubric');
select is((select count(*)::int from public.hackathon_announcements a
            where not exists (select 1 from public.hackathons h where h.id = a.hackathon_id)), 0,
          'no announcements of unpublished events leak');
select is((select count(*)::int from public.hackathon_criteria c
            where not exists (select 1 from public.hackathons h where h.id = c.hackathon_id)), 0,
          'no rubric rows of unpublished events leak');
reset role;

-- Judges -------------------------------------------------------------------------------
set local role service_role;
select throws_ok($$ select public.assign_judge('00000000-0000-0000-0000-0000000000e1', (select v from ids where k = 'h'), 'hk_e9') $$,
  'P0001', 'not_a_judge', 'only people with the judge role can judge');
select lives_ok($$ select public.assign_judge('00000000-0000-0000-0000-0000000000e1', (select v from ids where k = 'h'), 'hk_e3') $$,
  'the organizer assigns judge 1');
select lives_ok($$ select public.assign_judge('00000000-0000-0000-0000-0000000000e1', (select v from ids where k = 'h'), 'hk_e4') $$,
  'and judge 2');

-- Registration window --------------------------------------------------------------------
insert into ids values ('alice', public.register_for_hackathon('00000000-0000-0000-0000-0000000000e5', (select v from ids where k = 'h'), null));
insert into ids values ('bob', public.register_for_hackathon('00000000-0000-0000-0000-0000000000e6', (select v from ids where k = 'h'), null));
insert into ids values ('team', public.create_team('00000000-0000-0000-0000-0000000000e7', 'Crew', ''));
reset role;
insert into public.team_members (team_id, user_id) values ((select v from ids where k = 'team'), '00000000-0000-0000-0000-0000000000e8');
-- Both joined well before the deadline (inside one test transaction now() never moves).
update public.team_members set joined_at = now() - interval '3 hours' where team_id = (select v from ids where k = 'team');
set local role service_role;
select throws_ok($$ select public.register_for_hackathon('00000000-0000-0000-0000-0000000000e8', (select v from ids where k = 'h'),
  (select v from ids where k = 'team')) $$, '42501', 'not_allowed', 'a plain member cannot register the team');
insert into ids values ('treg', public.register_for_hackathon('00000000-0000-0000-0000-0000000000e7', (select v from ids where k = 'h'), (select v from ids where k = 'team')));
select throws_ok($$ select public.register_for_hackathon('00000000-0000-0000-0000-0000000000e8', (select v from ids where k = 'h'), null) $$,
  'P0001', 'already_registered', 'nobody takes part twice (already in a registered team)');
select throws_ok($$ select public.register_for_hackathon('00000000-0000-0000-0000-0000000000e3', (select v from ids where k = 'h'), null) $$,
  'P0001', 'organizer_or_judge', 'a judge cannot take part');
select throws_ok($$ select public.register_for_hackathon('00000000-0000-0000-0000-0000000000e1', (select v from ids where k = 'h'), null) $$,
  'P0001', 'organizer_or_judge', 'the organizer cannot take part');
reset role;
insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-0000000000e5', 'judge');
set local role service_role;
select throws_ok($$ select public.assign_judge('00000000-0000-0000-0000-0000000000e1', (select v from ids where k = 'h'), 'hk_e5') $$,
  'P0001', 'judge_is_participant', 'a participant cannot become a judge of the same event');
reset role;

update public.hackathons set registration_opens_at = now() + interval '10 minutes', registration_closes_at = now() + interval '1 hour'
 where id = (select v from ids where k = 'h');
set local role service_role;
select throws_ok($$ select public.register_for_hackathon('00000000-0000-0000-0000-0000000000e9', (select v from ids where k = 'h'), null) $$,
  'P0001', 'registration_not_open', 'registration before it opens is refused');
reset role;
update public.hackathons set registration_opens_at = now() - interval '2 hours', registration_closes_at = now() - interval '1 minute'
 where id = (select v from ids where k = 'h');
set local role service_role;
select throws_ok($$ select public.register_for_hackathon('00000000-0000-0000-0000-0000000000e9', (select v from ids where k = 'h'), null) $$,
  'P0001', 'registration_closed', 'registration after it closes is refused');

-- Entries until the deadline ---------------------------------------------------------------
select throws_ok($$ select public.submit_hackathon_entry('00000000-0000-0000-0000-0000000000e8', (select v from ids where k = 'treg'),
  'https://github.com/crew/app', null, '') $$, '42501', 'not_allowed', 'a plain member cannot submit for the team');
insert into ids values ('e_alice', public.submit_hackathon_entry('00000000-0000-0000-0000-0000000000e5', (select v from ids where k = 'alice'),
  'https://github.com/alice/app', 'https://alice.example/demo', 'Alice''s entry'));
insert into ids values ('e_bob', public.submit_hackathon_entry('00000000-0000-0000-0000-0000000000e6', (select v from ids where k = 'bob'),
  'https://github.com/bob/app', null, ''));
insert into ids values ('e_team', public.submit_hackathon_entry('00000000-0000-0000-0000-0000000000e7', (select v from ids where k = 'treg'),
  'https://github.com/crew/app', null, ''));
select is(public.submit_hackathon_entry('00000000-0000-0000-0000-0000000000e5', (select v from ids where k = 'alice'),
  'https://github.com/alice/app2', null, 'Updated'), (select v from ids where k = 'e_alice'), 'an entry can be updated before the deadline');
select throws_ok(format($$ select public.save_judge_scores('00000000-0000-0000-0000-0000000000e3', %L, '{}', '') $$, (select v from ids where k = 'e_alice')),
  'P0001', 'judging_not_open', 'judging cannot start before the deadline');
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e3","role":"authenticated"}';
select is_empty($$ select 1 from public.hackathon_entries $$, 'judges cannot see entries before the deadline');
reset role;

-- The deadline passes.
update public.hackathons set submission_deadline = now() - interval '1 second' where id = (select v from ids where k = 'h');
set local role service_role;
select throws_ok($$ select public.submit_hackathon_entry('00000000-0000-0000-0000-0000000000e5', (select v from ids where k = 'alice'),
  'https://github.com/alice/late', null, '') $$, 'P0001', 'deadline_passed', 'entries are frozen after the deadline');
select throws_ok($$ select public.withdraw_registration('00000000-0000-0000-0000-0000000000e6', (select v from ids where k = 'bob')) $$,
  'P0001', 'deadline_passed', 'withdrawing after the deadline is refused');

-- Scoring --------------------------------------------------------------------------------
create temp table crit as select id, position from public.hackathon_criteria where hackathon_id = (select v from ids where k = 'h');
grant select on crit to public;
select throws_ok(format($$ select public.save_judge_scores('00000000-0000-0000-0000-0000000000e9', %L, '{}', '') $$, (select v from ids where k = 'e_alice')),
  '42501', 'not_a_judge_here', 'non-judges cannot score');
select throws_ok(format($$ select public.save_judge_scores('00000000-0000-0000-0000-0000000000e3', %L, %L, '') $$, (select v from ids where k = 'e_alice'),
  jsonb_build_object((select id from crit where position = 1)::text, 4)), '22023', 'missing_score', 'every criterion must be scored');
select throws_ok(format($$ select public.save_judge_scores('00000000-0000-0000-0000-0000000000e3', %L, %L, '') $$, (select v from ids where k = 'e_alice'),
  jsonb_build_object((select id from crit where position = 1)::text, 5, (select id from crit where position = 2)::text, 2)),
  '22023', 'invalid_score', 'scores go from 0 to 4');
-- Everyone ends on 75%: Alice 4+2, Bob 3+3, Crew 2+4. The first criterion breaks the tie.
select public.save_judge_scores(j::uuid, (select v from ids where k = e),
  jsonb_build_object((select id from crit where position = 1)::text, c1, (select id from crit where position = 2)::text, c2),
  case when e = 'e_alice' then 'Clear demo, thin tests' else '' end)
  from (values ('e_alice', 4, 2), ('e_bob', 3, 3), ('e_team', 2, 4)) as x(e, c1, c2),
       unnest(array['00000000-0000-0000-0000-0000000000e3', '00000000-0000-0000-0000-0000000000e4']) j;
select lives_ok(format($$ select public.save_judge_scores('00000000-0000-0000-0000-0000000000e3', %L, %L, 'Changed my mind') $$,
  (select v from ids where k = 'e_alice'),
  jsonb_build_object((select id from crit where position = 1)::text, 4, (select id from crit where position = 2)::text, 2)),
  'a judge can change their own scores before results');
reset role;
select ok(private.judge_conflict('00000000-0000-0000-0000-0000000000e8', (select v from ids where k = 'e_team')),
  'a team member would be in conflict with the team''s entry');
set local role service_role;
select is((select count(*)::int from public.judge_queue('00000000-0000-0000-0000-0000000000e3', (select v from ids where k = 'h'))), 3,
  'a judge''s queue lists the entries they may score');
select is((select count(*)::int from public.judge_queue('00000000-0000-0000-0000-0000000000e9', (select v from ids where k = 'h'))), 0,
  'a non-judge gets an empty queue');
select is((select count(*)::int from public.organizer_entries('00000000-0000-0000-0000-0000000000e9', (select v from ids where k = 'h'))), 0,
  'only organizers get the entry list');
reset role;

-- Who can see scores ------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e3","role":"authenticated"}';
select is((select count(distinct judge_id)::int from public.judge_scores), 1, 'a judge sees only their own scores');
select is((select count(*)::int from public.judge_scores), 6, 'all six of them');
select ok((select count(*) from public.hackathon_entries) = 3, 'judges see entries after the deadline');
select throws_ok($$ update public.judge_scores set score = 0 $$, '42501', null, 'scores cannot be edited directly');
select throws_ok($$ insert into public.judge_scores (entry_id, judge_id, criterion_id, score)
  values ((select v from ids where k = 'e_bob'), '00000000-0000-0000-0000-0000000000e3', (select id from crit where position = 1), 4) $$,
  '42501', null, 'scores cannot be inserted directly');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e5","role":"authenticated"}';
select is_empty($$ select 1 from public.judge_scores $$, 'a participant cannot see any scores');
select is_empty($$ select 1 from public.judge_feedback $$, 'or judges'' feedback');
select is_empty($$ select 1 from public.hackathon_results $$, 'results are hidden until published');
select throws_ok($$ select public.save_judge_scores('00000000-0000-0000-0000-0000000000e5', (select v from ids where k = 'e_bob'), '{}', '') $$,
  '42501', null, 'participants cannot call the scoring function');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e9","role":"authenticated"}';
select is_empty($$ select 1 from public.judge_scores $$, 'outsiders cannot see scores');
select is_empty($$ select 1 from public.hackathon_entries $$, 'or entries before results');
reset role;
set local role anon;
select throws_ok($$ select * from public.judge_scores $$, '42501', null, 'signed-out visitors cannot read scores at all');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1","role":"authenticated"}';
select is((select count(*)::int from public.judge_scores), 12, 'the organizer sees every score');
reset role;

-- Contributions for the team's entry (2 members accepted → team XP).
insert into public.contributions (team_id, hackathon_id, user_id, title, status) values
  ((select v from ids where k = 'team'), (select v from ids where k = 'h'), '00000000-0000-0000-0000-0000000000e7', 'Backend', 'accepted'),
  ((select v from ids where k = 'team'), (select v from ids where k = 'h'), '00000000-0000-0000-0000-0000000000e8', 'Frontend', 'accepted');
select throws_ok($$ insert into public.contributions (team_id, user_id, title)
  values ((select v from ids where k = 'team'), '00000000-0000-0000-0000-0000000000e8', 'Nowhere') $$, '23514', null,
  'a contribution is for one project or one hackathon');

-- Ranking and tie-breaks ---------------------------------------------------------------------
set local role service_role;
select results_eq(
  format($$ select rank, final_score, top_criterion_score from public.hackathon_standings(%L) order by rank $$, (select v from ids where k = 'h')),
  $$ values (1::bigint, 75.00::numeric, 4.00::numeric), (2::bigint, 75.00::numeric, 3.00::numeric), (3::bigint, 75.00::numeric, 2.00::numeric) $$,
  'equal totals are ordered by the first criterion');
select is((select entry_id from public.hackathon_standings((select v from ids where k = 'h')) where rank = 1), (select v from ids where k = 'e_alice'),
  'Alice ranks first on the tie-break');

-- Publishing ----------------------------------------------------------------------------------
select throws_ok($$ select public.publish_hackathon_results('00000000-0000-0000-0000-0000000000e3', (select v from ids where k = 'h')) $$,
  '42501', 'not_allowed', 'a judge cannot publish results');
select is(public.publish_hackathon_results('00000000-0000-0000-0000-0000000000e1', (select v from ids where k = 'h')), 3,
  'the organizer publishes 3 results');
select throws_ok($$ select public.publish_hackathon_results('00000000-0000-0000-0000-0000000000e1', (select v from ids where k = 'h')) $$,
  'P0001', 'not_publishable', 'results are published once');
select throws_ok(format($$ select public.save_judge_scores('00000000-0000-0000-0000-0000000000e3', %L, %L, '') $$, (select v from ids where k = 'e_bob'),
  jsonb_build_object((select id from crit where position = 1)::text, 4, (select id from crit where position = 2)::text, 4)),
  'P0001', 'scores_locked', 'scores are locked after publishing');
reset role;

select is((select medal::text from public.event_medals where user_id = '00000000-0000-0000-0000-0000000000e5'), 'gold', 'Alice gets Gold');
select is((select medal::text from public.event_medals where user_id = '00000000-0000-0000-0000-0000000000e6'), 'silver', 'Bob gets Silver');
select is((select count(*)::int from public.event_medals where medal = 'bronze'), 2, 'both team members get Bronze');
select is((select count(*)::int from public.event_medals), 4, 'four medals in all, once each');
select is((select amount from public.team_xp_ledger where idempotency_key =
  format('hackathon:%s:%s', (select v from ids where k = 'h'), (select v from ids where k = 'team'))), 300,
  'the team gets 300 team XP for a valid entry');
select throws_ok($$ update public.hackathon_results set rank = 1 $$, '42501', null, 'published results are never edited');

set local role anon;
select is((select count(*)::int from public.hackathon_results), 3, 'the public sees the ranking after publishing');
select is((select count(*)::int from public.hackathon_entries), 3, 'and the entries');
select throws_ok($$ select * from public.judge_scores $$, '42501', null, 'but never individual scores');
select is((select array_agg(entrant || ':' || coalesce(medal::text, '-') order by rank) from public.hackathon_public_results((select v from ids where k = 'h'))),
  array['hk_e5:gold', 'hk_e6:silver', 'Crew:bronze'], 'public results show names, places and medals');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e5","role":"authenticated"}';
select is((select array_agg(comments order by comments) from public.my_entry_feedback((select v from ids where k = 'e_alice'))),
  array['Changed my mind', 'Clear demo, thin tests'],
  'a participant reads both judges'' feedback on their own entry, without judge names');
select is((select count(*)::int from public.my_entry_feedback((select v from ids where k = 'e_bob'))), 0,
  'but not on someone else''s entry');
select is((select medal::text from public.event_medals), 'gold', 'and sees their own medal');
reset role;

select * from finish();
rollback;
