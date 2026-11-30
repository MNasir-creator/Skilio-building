-- pgTAP: projects, reviews, teams, invites, roles, tasks, chat, links,
-- contributions, team XP. Every rule is checked in the database itself.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(93);

-- Fixtures ---------------------------------------------------------------------------
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000b1', 'owner@example.test'),
  ('00000000-0000-0000-0000-0000000000b2', 'mate@example.test'),
  ('00000000-0000-0000-0000-0000000000b3', 'outsider@example.test'),
  ('00000000-0000-0000-0000-0000000000b4', 'mentor@example.test'),
  ('00000000-0000-0000-0000-0000000000b5', 'exmember-mentor@example.test'),
  ('00000000-0000-0000-0000-0000000000b6', 'solo@example.test');
update public.profiles set onboarded_at = now(), username = 'owner_b1' where id = '00000000-0000-0000-0000-0000000000b1';
update public.profiles set onboarded_at = now(), username = 'mate_b2' where id = '00000000-0000-0000-0000-0000000000b2';
update public.profiles set onboarded_at = now(), username = 'outsider_b3' where id = '00000000-0000-0000-0000-0000000000b3';
update public.profiles set onboarded_at = now(), username = 'mentor_b4' where id = '00000000-0000-0000-0000-0000000000b4';
update public.profiles set onboarded_at = now(), username = 'exmentor_b5' where id = '00000000-0000-0000-0000-0000000000b5';
update public.profiles set onboarded_at = now(), username = 'solo_b6' where id = '00000000-0000-0000-0000-0000000000b6';
insert into public.user_roles (user_id, role) values
  ('00000000-0000-0000-0000-0000000000b4', 'mentor'),
  ('00000000-0000-0000-0000-0000000000b5', 'mentor');

insert into public.projects (id, slug, title, kind, team_allowed, status) values
  ('c1000000-0000-4000-8000-000000000001', 'team-proj', 'Team project', 'real_world', true, 'published'),
  ('c1000000-0000-4000-8000-000000000002', 'solo-proj', 'Solo project', 'guided', false, 'published'),
  ('c1000000-0000-4000-8000-000000000003', 'draft-proj', 'Draft project', 'guided', false, 'draft');
insert into public.rubric_criteria (id, project_id, position, title, weight) values
  ('c2000000-0000-4000-8000-000000000001', 'c1000000-0000-4000-8000-000000000001', 1, 'Works', 2),
  ('c2000000-0000-4000-8000-000000000002', 'c1000000-0000-4000-8000-000000000001', 2, 'Readable', 1),
  ('c2000000-0000-4000-8000-000000000003', 'c1000000-0000-4000-8000-000000000002', 1, 'Done', 1);

select is(private.setting_int('xp.team_project'), 500, 'team project XP is a game setting (500)');
select ok(private.is_github_repo_url('https://github.com/skilio-dev/data-app'), 'a GitHub repository URL is accepted');
select ok(not private.is_github_repo_url('http://github.com/a/b'), 'plain http is refused');
select ok(not private.is_github_repo_url('https://gitlab.com/a/b'), 'other hosts are refused');
select ok(not private.is_github_repo_url('javascript:alert(1)//github.com/a/b'), 'script links are refused');
select ok(not private.is_github_repo_url('https://github.com/a/..'), 'path tricks are refused');
select ok(((private.is_github_repo_url($$https://github.com/skilio-dev/data-app$$) = true) and (private.is_github_repo_url($$https://github.com/a/b/$$) = true) and (private.is_github_repo_url($$https://github.com/A1/repo.name_2$$) = true) and (private.is_github_repo_url($$http://github.com/a/b$$) = false) and (private.is_github_repo_url($$https://gitlab.com/a/b$$) = false) and (private.is_github_repo_url($$https://github.com/a$$) = false) and (private.is_github_repo_url($$https://github.com/a/b/c$$) = false) and (private.is_github_repo_url($$https://github.com/-bad/b$$) = false) and (private.is_github_repo_url($$https://github.com/a/..$$) = false) and (private.is_github_repo_url($$https://github.com.evil.example/a/b$$) = false) and (private.is_github_repo_url($$javascript:alert(1)//github.com/a/b$$) = false) and (private.is_github_repo_url($$https://github.com/a/b?x=1$$) = false)), 'the database and the app agree on 12 GitHub link cases (tests/unit/teams.test.ts)');

-- Teams ----------------------------------------------------------------------------------
set local role service_role;
create temp table t on commit drop as
  select public.create_team('00000000-0000-0000-0000-0000000000b1', 'Data crew', 'We build things') as team;
grant select on t to public;   -- test bookkeeping only: lets the browser roles below read the team id
reset role;
select is((select role::text from public.team_members where team_id = (select team from t)
  and user_id = '00000000-0000-0000-0000-0000000000b1'), 'owner', 'the creator owns the team');

set local role service_role;
select throws_ok($$ select public.invite_by_username('00000000-0000-0000-0000-0000000000b3', (select team from t), 'mate_b2') $$,
  '42501', 'not_allowed', 'a non-member cannot invite');
select throws_ok($$ select public.invite_by_username('00000000-0000-0000-0000-0000000000b1', (select team from t), 'nobody_here') $$,
  'P0002', 'user_not_found', 'inviting an unknown username fails');
create temp table t_inv on commit drop as
  select public.invite_by_username('00000000-0000-0000-0000-0000000000b1', (select team from t), 'MATE_B2') as id;
select throws_ok($$ select public.respond_to_invite('00000000-0000-0000-0000-0000000000b3', (select id from t_inv), true) $$,
  'P0002', 'invite_not_found', 'only the invited person can accept an invite');
select lives_ok($$ select public.respond_to_invite('00000000-0000-0000-0000-0000000000b2', (select id from t_inv), true) $$,
  'the invited person accepts');
select throws_ok($$ select public.respond_to_invite('00000000-0000-0000-0000-0000000000b2', (select id from t_inv), true) $$,
  'P0002', 'invite_not_found', 'an invite works once');
select throws_ok($$ select public.invite_by_username('00000000-0000-0000-0000-0000000000b1', (select team from t), 'mate_b2') $$,
  'P0001', 'already_member', 'members cannot be invited again');
select throws_ok($$ select public.invite_by_username('00000000-0000-0000-0000-0000000000b2', (select team from t), 'outsider_b3') $$,
  '42501', 'not_allowed', 'a plain member cannot invite');

-- Link invite: the ex-member mentor joins, then leaves (stays a former member).
select public.create_invite_link('00000000-0000-0000-0000-0000000000b1', (select team from t), repeat('a', 64));
select lives_ok($$ select public.join_by_link('00000000-0000-0000-0000-0000000000b5', repeat('a', 64)) $$,
  'anyone with a valid link can join');
select lives_ok($$ select public.remove_team_member('00000000-0000-0000-0000-0000000000b5', (select team from t),
  '00000000-0000-0000-0000-0000000000b5') $$, 'a member can leave');
select throws_ok($$ select public.join_by_link('00000000-0000-0000-0000-0000000000b3', repeat('b', 64)) $$,
  'P0002', 'invite_not_found', 'an unknown link does nothing');
select public.create_invite_link('00000000-0000-0000-0000-0000000000b1', (select team from t), repeat('c', 64));
select throws_ok($$ select public.join_by_link('00000000-0000-0000-0000-0000000000b3', repeat('a', 64)) $$,
  'P0002', 'invite_not_found', 'a replaced link stops working');
reset role;
update public.team_invites set expires_at = now() - interval '1 minute' where token_hash = repeat('c', 64);
set local role service_role;
select throws_ok($$ select public.join_by_link('00000000-0000-0000-0000-0000000000b3', repeat('c', 64)) $$,
  'P0001', 'invite_expired', 'an expired link does not work');
reset role;
update public.game_settings set value = '2' where key = 'team.max_members';
set local role service_role;
select public.create_invite_link('00000000-0000-0000-0000-0000000000b1', (select team from t), repeat('d', 64));
select throws_ok($$ select public.join_by_link('00000000-0000-0000-0000-0000000000b3', repeat('d', 64)) $$,
  'P0001', 'team_full', 'a full team cannot grow');
reset role;
update public.game_settings set value = '6' where key = 'team.max_members';

-- Roles
set local role service_role;
select throws_ok($$ select public.set_team_role('00000000-0000-0000-0000-0000000000b2', (select team from t),
  '00000000-0000-0000-0000-0000000000b2', 'owner') $$, '42501', 'not_allowed', 'a member cannot make themselves owner');
select lives_ok($$ select public.set_team_role('00000000-0000-0000-0000-0000000000b1', (select team from t),
  '00000000-0000-0000-0000-0000000000b2', 'maintainer') $$, 'the owner promotes a maintainer');
select throws_ok($$ select public.remove_team_member('00000000-0000-0000-0000-0000000000b1', (select team from t),
  '00000000-0000-0000-0000-0000000000b1') $$, 'P0001', 'owner_must_hand_over', 'the owner must hand over before leaving');
select throws_ok($$ select public.remove_team_member('00000000-0000-0000-0000-0000000000b2', (select team from t),
  '00000000-0000-0000-0000-0000000000b1') $$, '42501', 'not_allowed', 'a maintainer cannot remove the owner');
reset role;

-- Member-only data (RLS) ---------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}';
select is((select count(*)::int from public.teams), 1, 'a member sees their team');
select is((select count(*)::int from public.team_roster((select team from t))), 2, 'a member sees the roster (former members excluded)');
select lives_ok($$ insert into public.team_tasks (team_id, title, created_by, assignee_id)
  values ((select team from t), 'Load the data', '00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-0000000000b1') $$,
  'a member adds a task for a teammate');
select throws_ok($$ insert into public.team_tasks (team_id, title, created_by, assignee_id)
  values ((select team from t), 'Bad', '00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-0000000000b3') $$,
  '42501', null, 'tasks cannot be assigned to non-members');
select lives_ok($$ update public.team_tasks set status = 'doing' where title = 'Load the data' $$, 'a member moves a task');
select throws_ok($$ insert into public.team_messages (team_id, user_id, body) values ((select team from t),
  '00000000-0000-0000-0000-0000000000b2', 'hi') $$, '42501', null, 'chat is written only through the server (rate-limited)');
select throws_ok($$ insert into public.team_repos (team_id, url, added_by) values ((select team from t),
  'https://evil.example/a/b', '00000000-0000-0000-0000-0000000000b2') $$, '23514', null, 'only GitHub links can be added');
select lives_ok($$ insert into public.team_repos (team_id, url, added_by, project_id) values ((select team from t),
  'https://github.com/data-crew/sales-report', '00000000-0000-0000-0000-0000000000b2', 'c1000000-0000-4000-8000-000000000001') $$,
  'a member adds the team''s GitHub repository');
select lives_ok($$ insert into public.contributions (team_id, project_id, user_id, title)
  values ((select team from t), 'c1000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-0000000000b2', 'Cleaned the data') $$,
  'a member logs their own contribution');
select throws_ok($$ insert into public.contributions (team_id, project_id, user_id, title)
  values ((select team from t), 'c1000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-0000000000b1', 'Fake') $$,
  '42501', null, 'nobody logs a contribution in someone else''s name');
select throws_ok($$ insert into public.contributions (team_id, project_id, user_id, title, status)
  values ((select team from t), 'c1000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-0000000000b2', 'Self-approved', 'accepted') $$,
  '42501', null, 'nobody logs an already-accepted contribution');
select throws_ok($$ update public.contributions set status = 'accepted' $$, '42501', null,
  'contribution status cannot be changed directly');
select throws_ok($$ insert into public.team_xp_ledger (team_id, amount, source_type, idempotency_key)
  values ((select team from t), 99999, 'team_project', 'fake') $$, '42501', null, 'team XP cannot be added from the browser');
select throws_ok($$ update public.team_stats set total_xp = 99999 $$, '42501', null, 'team totals cannot be changed from the browser');
select throws_ok($$ select public.review_submission('00000000-0000-0000-0000-0000000000b2', gen_random_uuid(), '{}', '') $$,
  '42501', null, 'learners cannot call the review function');
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000b3","role":"authenticated"}';
select is_empty($$ select 1 from public.teams $$, 'an outsider cannot see the team');
select is_empty($$ select 1 from public.team_tasks $$, 'an outsider cannot see the task board');
select is_empty($$ select 1 from public.contributions $$, 'an outsider cannot see contributions');
select is_empty($$ select 1 from public.team_roster((select team from t)) $$, 'an outsider cannot read the roster');
select throws_ok($$ insert into public.team_tasks (team_id, title, created_by)
  values ((select team from t), 'Sneaky', '00000000-0000-0000-0000-0000000000b3') $$, '42501', null,
  'an outsider cannot add tasks');
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000b5","role":"authenticated"}';
select is_empty($$ select 1 from public.team_messages $$, 'a former member can no longer read the chat');
reset role;

set local role service_role;
select throws_ok($$ select public.send_team_message('00000000-0000-0000-0000-0000000000b3', (select team from t), 'spam') $$,
  '42501', 'not_allowed', 'outsiders cannot post in the chat');
select lives_ok($$ select public.send_team_message('00000000-0000-0000-0000-0000000000b1', (select team from t), 'Hello team') $$,
  'a member posts in the chat');
reset role;
select is((select count(*)::int from public.xp_ledger where user_id = '00000000-0000-0000-0000-0000000000b1'), 0,
  'chat messages earn nothing');

-- Contributions ------------------------------------------------------------------------------
insert into public.contributions (id, team_id, project_id, user_id, title) values
  ('c3000000-0000-4000-8000-000000000001', (select team from t), 'c1000000-0000-4000-8000-000000000001',
   '00000000-0000-0000-0000-0000000000b1', 'Built the report');
set local role service_role;
select throws_ok($$ select public.review_contribution('00000000-0000-0000-0000-0000000000b1',
  'c3000000-0000-4000-8000-000000000001', true) $$, 'P0001', 'own_contribution', 'nobody accepts their own contribution');
select lives_ok($$ select public.review_contribution('00000000-0000-0000-0000-0000000000b2',
  'c3000000-0000-4000-8000-000000000001', true) $$, 'a maintainer accepts the owner''s contribution');
select lives_ok($$ select public.review_contribution('00000000-0000-0000-0000-0000000000b1',
  (select id from public.contributions where title = 'Cleaned the data'), true) $$, 'the owner accepts the maintainer''s contribution');
select throws_ok($$ select public.review_contribution('00000000-0000-0000-0000-0000000000b1',
  'c3000000-0000-4000-8000-000000000001', false) $$, 'P0002', 'contribution_not_pending', 'a decision is final');

-- Submissions --------------------------------------------------------------------------------
select throws_ok($$ select public.submit_project('00000000-0000-0000-0000-0000000000b1', 'c1000000-0000-4000-8000-000000000003',
  null, 'https://github.com/a/b', '') $$, 'P0002', 'project_not_found', 'draft projects cannot be submitted');
select throws_ok($$ select public.submit_project('00000000-0000-0000-0000-0000000000b1', 'c1000000-0000-4000-8000-000000000002',
  (select team from t), 'https://github.com/a/b', '') $$, 'P0001', 'solo_project', 'solo projects cannot be submitted as a team');
select throws_ok($$ select public.submit_project('00000000-0000-0000-0000-0000000000b3', 'c1000000-0000-4000-8000-000000000001',
  (select team from t), 'https://github.com/a/b', '') $$, '42501', 'not_allowed', 'outsiders cannot submit for a team');
select throws_ok($$ select public.submit_project('00000000-0000-0000-0000-0000000000b1', 'c1000000-0000-4000-8000-000000000001',
  (select team from t), 'https://not-github.example/a/b', '') $$, '23514', null, 'the repository must be a GitHub link');
create temp table t_sub on commit drop as select public.submit_project('00000000-0000-0000-0000-0000000000b1',
  'c1000000-0000-4000-8000-000000000001', (select team from t), 'https://github.com/data-crew/sales-report', 'Ready') as id;
select throws_ok($$ select public.submit_project('00000000-0000-0000-0000-0000000000b2', 'c1000000-0000-4000-8000-000000000001',
  (select team from t), 'https://github.com/data-crew/sales-report', '') $$, 'P0001', 'submission_open',
  'one open submission per team and project');

-- Reviewer rules -----------------------------------------------------------------------------
select throws_ok($$ select public.review_submission('00000000-0000-0000-0000-0000000000b3', (select id from t_sub), '{}', '') $$,
  '42501', 'not_a_reviewer', 'only mentors and admins review');
reset role;
insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-0000000000b1', 'mentor');
set local role service_role;
select throws_ok($$ select public.review_submission('00000000-0000-0000-0000-0000000000b1', (select id from t_sub), '{}', '') $$,
  '42501', 'review_conflict', 'a mentor cannot review their own work');
reset role;
select is(private.review_conflict('00000000-0000-0000-0000-0000000000b5', (select id from t_sub)), 'own_team',
  'a mentor who used to be in the team cannot review it');
set local role service_role;
select throws_ok($$ select public.review_submission('00000000-0000-0000-0000-0000000000b5', (select id from t_sub), '{}', '') $$,
  '42501', 'review_conflict', 'the database refuses that review');
select throws_ok(format($$ select public.review_submission('00000000-0000-0000-0000-0000000000b4', %L, '{"c2000000-0000-4000-8000-000000000001": {"score": 4}}', '') $$, (select id from t_sub)),
  '22023', 'missing_score', 'every criterion must be scored');
select throws_ok(format($$ select public.review_submission('00000000-0000-0000-0000-0000000000b4', %L,
  '{"c2000000-0000-4000-8000-000000000001": {"score": 5}, "c2000000-0000-4000-8000-000000000002": {"score": 4}}', '') $$, (select id from t_sub)),
  '22023', 'invalid_score', 'scores are 0 to 4');

-- A passing review: (4*2 + 3*1) / 12 = 91%
select is((public.review_submission('00000000-0000-0000-0000-0000000000b4', (select id from t_sub),
  '{"c2000000-0000-4000-8000-000000000001": {"score": 4, "comment": "Solid"}, "c2000000-0000-4000-8000-000000000002": {"score": 3}}',
  'Good work') ->> 'score_percent')::int, 91, 'the weighted score is 91%');
reset role;
select is((select status::text from public.project_submissions where id = (select id from t_sub)), 'passed', 'the submission passed');
select ok(exists(select 1 from public.team_project_completions where team_id = (select team from t)
  and project_id = 'c1000000-0000-4000-8000-000000000001'), 'the team project is verified');
select is((select count(*)::int from public.xp_ledger where source_type = 'real_project' and amount = 400
  and source_id = 'c1000000-0000-4000-8000-000000000001'), 2, 'each of the 2 contributors gets 400 XP');
select is((select count(*)::int from public.team_xp_ledger where team_id = (select team from t)), 1, 'the team gets one award');
select is((select total_xp from public.team_stats where team_id = (select team from t)), 500, 'team XP is 500');
select is((select tier::text from public.team_stats where team_id = (select team from t)), 'none', '500 team XP is below Bronze');
select is((select count(*)::int from public.project_completions where project_id = 'c1000000-0000-4000-8000-000000000001'), 2,
  'both contributors have the project verified');
select is(private.verified_project_count('00000000-0000-0000-0000-0000000000b1'), 0,
  'verified projects do not count toward medals until Phase 5');
update public.game_settings set value = '1' where key = 'medal.count_verified_projects';
select is(private.verified_project_count('00000000-0000-0000-0000-0000000000b1'), 1, 'one switch turns counting on');
update public.game_settings set value = '0' where key = 'medal.count_verified_projects';

set local role service_role;
select throws_ok($$ select public.review_submission('00000000-0000-0000-0000-0000000000b4', (select id from t_sub),
  '{"c2000000-0000-4000-8000-000000000001": {"score": 4}, "c2000000-0000-4000-8000-000000000002": {"score": 4}}', '') $$,
  'P0002', 'submission_not_open', 'a submission is reviewed once');
select throws_ok($$ select public.submit_project('00000000-0000-0000-0000-0000000000b1', 'c1000000-0000-4000-8000-000000000001',
  (select team from t), 'https://github.com/data-crew/sales-report', '') $$, 'P0001', 'already_verified',
  'a verified team project cannot be resubmitted for more XP');
reset role;
select throws_ok($$ update public.reviews set passed = false $$, '42501', null, 'reviews are never edited');

-- Solo project: a zero on any criterion fails, even at 70%+ overall (guided, 1 criterion here -> 0%).
set local role service_role;
create temp table t_solo on commit drop as select public.submit_project('00000000-0000-0000-0000-0000000000b6',
  'c1000000-0000-4000-8000-000000000002', null, 'https://github.com/solo/first', '') as id;
select is((public.review_submission('00000000-0000-0000-0000-0000000000b4', (select id from t_solo),
  '{"c2000000-0000-4000-8000-000000000003": {"score": 0}}', 'Missing') ->> 'passed')::boolean, false,
  'a zero fails the review');
reset role;
select is((select count(*)::int from public.xp_ledger where user_id = '00000000-0000-0000-0000-0000000000b6'), 0,
  'a failed review awards nothing');
set local role service_role;
create temp table t_solo2 on commit drop as select public.submit_project('00000000-0000-0000-0000-0000000000b6',
  'c1000000-0000-4000-8000-000000000002', null, 'https://github.com/solo/first', 'Fixed') as id;
select is((public.review_submission('00000000-0000-0000-0000-0000000000b4', (select id from t_solo2),
  '{"c2000000-0000-4000-8000-000000000003": {"score": 3}}', 'Nice') ->> 'passed')::boolean, true,
  'a resubmission can pass');
reset role;
select is((select sum(amount)::int from public.xp_ledger where user_id = '00000000-0000-0000-0000-0000000000b6'
  and source_type = 'guided_project'), 200, 'a guided project earns 200 XP once');

-- A team with one contributor: personal XP, but no team XP.
set local role service_role;
create temp table t2 on commit drop as select public.create_team('00000000-0000-0000-0000-0000000000b6', 'Solo crew', '') as team;
reset role;
insert into public.contributions (team_id, project_id, user_id, title, status) values
  ((select team from t2), 'c1000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-0000000000b6', 'All of it', 'accepted');
set local role service_role;
select public.review_submission('00000000-0000-0000-0000-0000000000b4',
  public.submit_project('00000000-0000-0000-0000-0000000000b6', 'c1000000-0000-4000-8000-000000000001', (select team from t2),
    'https://github.com/solo/team', ''),
  '{"c2000000-0000-4000-8000-000000000001": {"score": 4}, "c2000000-0000-4000-8000-000000000002": {"score": 4}}', '');
reset role;
select is((select count(*)::int from public.team_xp_ledger where team_id = (select team from t2)), 0,
  'team XP needs accepted contributions from at least 2 members');
select is((select count(*)::int from public.xp_ledger where user_id = '00000000-0000-0000-0000-0000000000b6'
  and source_type = 'real_project'), 1, 'the single contributor still gets personal XP');

-- Solo work by a teammate is a conflict too.
set local role service_role;
create temp table t_mate on commit drop as select public.submit_project('00000000-0000-0000-0000-0000000000b2',
  'c1000000-0000-4000-8000-000000000002', null, 'https://github.com/mate/solo', '') as id;
reset role;
select is(private.review_conflict('00000000-0000-0000-0000-0000000000b1', (select id from t_mate)), 'teammate',
  'a mentor cannot review a current teammate''s solo work');
select is(private.review_conflict('00000000-0000-0000-0000-0000000000b4', (select id from t_mate)), null,
  'an unrelated mentor can');
set local role service_role;
select ok(exists(select 1 from public.review_queue('00000000-0000-0000-0000-0000000000b4') where submission_id = (select id from t_mate)),
  'the review queue lists work a mentor may review');
select ok(not exists(select 1 from public.review_queue('00000000-0000-0000-0000-0000000000b1') where submission_id = (select id from t_mate)),
  'the review queue never lists conflicted work');
select is((select count(*)::int from public.review_queue('00000000-0000-0000-0000-0000000000b3')), 0,
  'non-mentors get an empty queue');
reset role;

-- Tiers, append-only, rebuild -------------------------------------------------------------------
select private.award_team_xp((select team from t), 500, 'team_project', null, 'test:tier');
select is((select tier::text from public.team_stats where team_id = (select team from t)), 'bronze', '1,000 team XP is Bronze');
select ok(not private.award_team_xp((select team from t), 500, 'team_project', null, 'test:tier'), 'a team award key works once');
select throws_ok($$ update public.team_xp_ledger set amount = 1 $$, '42501', 'table public.team_xp_ledger is append-only',
  'team XP rows are never edited');
create temp table t_stats on commit drop as select total_xp, tier from public.team_stats where team_id = (select team from t);
select public.rebuild_team_stats((select team from t));
select results_eq($$ select total_xp, tier from public.team_stats where team_id = (select team from t) $$,
  $$ select * from t_stats $$, 'team totals rebuild from the ledger');
delete from public.teams where id = (select team from t2);
select is((select count(*)::int from public.team_xp_ledger where team_id = (select team from t2)), 0,
  'deleting a team removes its rows');

select * from finish();
rollback;
