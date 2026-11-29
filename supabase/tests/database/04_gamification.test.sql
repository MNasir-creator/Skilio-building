-- pgTAP: XP ledger, levels, streaks, freezes, time zones, medals, triggers,
-- rebuild, leaderboard, and that no browser role can change any of it.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(66);

-- Fixtures ---------------------------------------------------------------------------
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000a001', 'xp1@example.test'),   -- UTC
  ('00000000-0000-0000-0000-00000000a002', 'xp2@example.test'),   -- UTC+14
  ('00000000-0000-0000-0000-00000000a003', 'xp3@example.test'),   -- UTC-12
  ('00000000-0000-0000-0000-00000000a004', 'xp4@example.test'),   -- streak lab
  ('00000000-0000-0000-0000-00000000a005', 'xp5@example.test');   -- streak lab 2
update public.profiles set username = 'xp_one', onboarded_at = now() where id = '00000000-0000-0000-0000-00000000a001';
update public.profiles set username = 'xp_two', onboarded_at = now(), timezone = 'Pacific/Kiritimati'
 where id = '00000000-0000-0000-0000-00000000a002';
update public.profiles set username = 'xp_three', onboarded_at = now(), timezone = 'Etc/GMT+12'
 where id = '00000000-0000-0000-0000-00000000a003';
update public.privacy_settings set leaderboard_visible = true where user_id = '00000000-0000-0000-0000-00000000a001';

-- Levels -------------------------------------------------------------------------------
select is(private.level_for_points(0, 5), 1, 'level 1 at 0 points');
select is(private.level_for_points(9, 5), 1, 'still level 1 at 9 points');
select is(private.level_for_points(10, 5), 2, 'level 2 at 10 points');
select is(private.level_for_points(99, 5), 4, 'level 4 at 99 points (one short of 5)');
select is(private.level_for_points(100, 5), 5, 'level 5 at exactly 100 points');
select is(private.level_for_points(659, 5), 11, 'level 11 at 659 points (one short of 12)');
select is(private.level_for_points(660, 5), 12, 'level 12 at exactly 660 points');
select is(private.level_for_points(2999, 5), 24, 'level 24 at 2999 points (one short of 25)');
select is(private.level_for_points(3000, 5), 25, 'level 25 at exactly 3000 points');
select is(private.level_for_points(3001, 5), 25, 'level 25 at 3001 points');

select is(private.setting_int('xp.quiz_passed'), 20, 'game settings hold the SPEC values');
select throws_ok($$ insert into public.game_settings (key, value) values ('bad.value', '"ten"') $$,
  '23514', null, 'game settings accept whole numbers only');

-- Ledger and duplicates ---------------------------------------------------------------------
select ok(private.award_xp('00000000-0000-0000-0000-00000000a001', 20, 'quiz', null, null, 'test:dup:1'),
  'first award with a key is recorded');
select ok(not private.award_xp('00000000-0000-0000-0000-00000000a001', 20, 'quiz', null, null, 'test:dup:1'),
  'the same key again is ignored');
select is((select count(*)::int from public.xp_ledger where idempotency_key = 'test:dup:1'), 1,
  'a duplicate award leaves one ledger row');
select is((select total_xp from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a001'), 20,
  'a duplicate award adds XP once');
select ok(not private.award_xp('00000000-0000-0000-0000-00000000a001', 0, 'quiz', null, null, 'test:zero'),
  'zero XP awards nothing');

select throws_ok($$ update public.xp_ledger set amount = 9999 $$, '42501', 'table public.xp_ledger is append-only',
  'ledger rows can never be updated, even by the database owner');
select throws_ok($$ delete from public.xp_ledger $$, '42501', 'table public.xp_ledger is append-only', 'ledger rows can never be deleted');

-- Points, levels and medals --------------------------------------------------------------------
select private.award_xp('00000000-0000-0000-0000-00000000a001', 980, 'quiz', null, null, 'test:bulk:1');
select is((select points from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a001'), 100,
  'points = floor(XP / 10)');
select is((select level from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a001'), 5,
  '1000 XP = 100 points = level 5');
select ok(exists(select 1 from public.user_medals where user_id = '00000000-0000-0000-0000-00000000a001' and medal = 'bronze'),
  'Bronze is awarded at level 5');
select private.award_xp('00000000-0000-0000-0000-00000000a001', 29000, 'quiz', null, null, 'test:bulk:2');
select is((select level from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a001'), 25,
  '30000 XP = level 25');
select ok(not exists(select 1 from public.user_medals where user_id = '00000000-0000-0000-0000-00000000a001'
  and medal in ('silver', 'gold')), 'no Silver or Gold without verified projects (zero until Phase 5)');

-- Streaks and missed days (UTC learner "a004") ------------------------------------------------------
select private.record_streak_day('00000000-0000-0000-0000-00000000a004', '2026-01-01 10:00Z');
select private.record_streak_day('00000000-0000-0000-0000-00000000a004', '2026-01-01 22:00Z');
select is((select current_streak from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a004'), 1,
  'a second activity on the same day does not add a day');
select private.record_streak_day('00000000-0000-0000-0000-00000000a004', '2026-01-02 08:00Z');
select is((select current_streak from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a004'), 2,
  'the next day adds one');
select private.record_streak_day('00000000-0000-0000-0000-00000000a004', '2026-01-05 08:00Z');
select is((select current_streak from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a004'), 1,
  'two missed days with no freezes restart the streak');
select is((select longest_streak from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a004'), 2,
  'the longest streak is remembered');
select private.record_streak_day('00000000-0000-0000-0000-00000000a004', '2026-01-04 08:00Z');
select is((select last_counted_local_date from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a004'),
  '2026-01-05'::date, 'an earlier date than one already counted is ignored');

select private.record_streak_day('00000000-0000-0000-0000-00000000a004', d)
  from generate_series('2026-01-06 08:00Z'::timestamptz, '2026-01-11 08:00Z', interval '1 day') d;
select is((select current_streak from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a004'), 7,
  'seven days in a row');
select is((select freezes from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a004'), 1,
  'the 7th streak day earns a freeze');
select is((select count(*)::int from public.xp_ledger where user_id = '00000000-0000-0000-0000-00000000a004'
  and source_type = 'streak_bonus' and amount = 20), 1, 'the 7th streak day earns 20 bonus XP once');

select private.record_streak_day('00000000-0000-0000-0000-00000000a004', '2026-01-13 08:00Z');
select is((select current_streak from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a004'), 8,
  'one missed day with a freeze keeps the streak (frozen day does not add length)');
select is((select freezes from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a004'), 0,
  'the freeze is used up');
select is((select kind::text from public.streak_days where user_id = '00000000-0000-0000-0000-00000000a004'
  and local_date = '2026-01-12'), 'frozen', 'the missed day is recorded as frozen');

-- Two freezes cover two missed days; the cap is 2 (learner "a005").
select private.record_streak_day('00000000-0000-0000-0000-00000000a005', d)
  from generate_series('2026-02-01 12:00Z'::timestamptz, '2026-02-21 12:00Z', interval '1 day') d;
select is((select current_streak from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a005'), 21,
  '21 days in a row');
select is((select freezes from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a005'), 2,
  'freezes are capped at 2 (three were earned)');
select is((select count(*)::int from public.xp_ledger where user_id = '00000000-0000-0000-0000-00000000a005'
  and source_type = 'streak_bonus'), 3, 'bonus on days 7, 14 and 21');
select private.record_streak_day('00000000-0000-0000-0000-00000000a005', '2026-02-24 12:00Z');
select is((select current_streak from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a005'), 22,
  'two missed days are covered by two freezes');
select is((select freezes from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a005'), 0,
  'both freezes are used');
select private.record_streak_day('00000000-0000-0000-0000-00000000a005', '2026-02-27 12:00Z');
select is((select current_streak from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a005'), 1,
  'missed days with no freezes left restart the streak');

-- Time zones ---------------------------------------------------------------------------------------
-- UTC+14: 09:59Z is 23:59 on 1 March locally; 10:01Z is already 2 March.
select private.record_streak_day('00000000-0000-0000-0000-00000000a002', '2026-03-01 09:59Z');
select private.record_streak_day('00000000-0000-0000-0000-00000000a002', '2026-03-01 10:01Z');
select is((select current_streak from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a002'), 2,
  'UTC+14: two minutes apart in UTC are two local days');
select is((select last_counted_local_date from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a002'),
  '2026-03-02'::date, 'UTC+14: the local date is used');
-- UTC-12: 11:00Z on 1 March is still 28 February locally.
select private.record_streak_day('00000000-0000-0000-0000-00000000a003', '2026-03-01 11:00Z');
select is((select local_date from public.streak_days where user_id = '00000000-0000-0000-0000-00000000a003'),
  '2026-02-28'::date, 'UTC-12: the day counts on the local date');
-- Moving from UTC+14 to UTC-12 would make "today" an already-counted day again.
update public.profiles set timezone = 'Etc/GMT+12' where id = '00000000-0000-0000-0000-00000000a002';
select private.record_streak_day('00000000-0000-0000-0000-00000000a002', '2026-03-02 20:00Z');
select is((select current_streak from public.user_stats where user_id = '00000000-0000-0000-0000-00000000a002'), 2,
  'a time zone change never counts an already-counted local date again');

-- Rebuild matches the running totals ---------------------------------------------------------------
create temp table t_before on commit drop as
  select user_id, total_xp, points, level, current_streak, longest_streak, freezes, last_counted_local_date
    from public.user_stats;
select public.rebuild_all_user_stats();
select set_eq(
  $$ select user_id, total_xp, points, level, current_streak, longest_streak, freezes, last_counted_local_date from public.user_stats $$,
  $$ select * from t_before $$,
  'rebuilding from the ledger and streak days gives the same totals');

-- Event triggers --------------------------------------------------------------------------------------
insert into public.learning_paths (id, slug, title, status) values
  ('a2000000-0000-4000-8000-000000000001', 'xp-path', 'XP path', 'published');
insert into public.courses (id, path_id, slug, title, status) values
  ('a2000000-0000-4000-8000-000000000002', 'a2000000-0000-4000-8000-000000000001', 'pandas-xp', 'Pandas XP', 'published');
insert into public.activity_skills (activity_type, activity_id, skill_id, is_primary)
  select 'course', 'a2000000-0000-4000-8000-000000000002', id, true from public.skills where slug = 'pandas';
insert into public.modules (id, course_id, title) values
  ('a2000000-0000-4000-8000-000000000003', 'a2000000-0000-4000-8000-000000000002', 'M');
insert into public.lessons (id, module_id, slug, title, status) values
  ('a2000000-0000-4000-8000-000000000004', 'a2000000-0000-4000-8000-000000000003', 'xp-lesson', 'XP lesson', 'published');
insert into public.quizzes (id, lesson_id, pass_percent) values
  ('a2000000-0000-4000-8000-000000000005', 'a2000000-0000-4000-8000-000000000004', 50);
insert into public.problems (id, slug, title, function_name, difficulty, status) values
  ('a2000000-0000-4000-8000-000000000006', 'xp-problem', 'XP problem', 'f', 'medium', 'published');

insert into public.quiz_attempts (user_id, quiz_id, answers, correct_count, total_count, score_percent, passed)
values ('00000000-0000-0000-0000-00000000a003', 'a2000000-0000-4000-8000-000000000005', '{}', 0, 1, 0, false);
select is((select count(*)::int from public.xp_ledger where user_id = '00000000-0000-0000-0000-00000000a003'
  and source_type = 'quiz'), 0, 'a failed quiz attempt earns nothing');
insert into public.quiz_attempts (user_id, quiz_id, answers, correct_count, total_count, score_percent, passed)
values ('00000000-0000-0000-0000-00000000a003', 'a2000000-0000-4000-8000-000000000005', '{}', 1, 1, 100, true),
       ('00000000-0000-0000-0000-00000000a003', 'a2000000-0000-4000-8000-000000000005', '{}', 1, 1, 100, true);
select is((select sum(amount)::int from public.xp_ledger where user_id = '00000000-0000-0000-0000-00000000a003'
  and source_type = 'quiz'), 20, 'passing a quiz twice earns 20 XP once');
select is((select s.xp from public.user_skill_stats s join public.skills k on k.id = s.skill_id
  where s.user_id = '00000000-0000-0000-0000-00000000a003' and k.slug = 'pandas'), 20,
  'the course''s primary skill receives the XP');
insert into public.lesson_completions (user_id, lesson_id)
values ('00000000-0000-0000-0000-00000000a003', 'a2000000-0000-4000-8000-000000000004');
select is((select amount from public.xp_ledger where idempotency_key =
  'lesson:a2000000-0000-4000-8000-000000000004:00000000-0000-0000-0000-00000000a003'), 10,
  'completing a lesson earns 10 XP');

set local role service_role;
create temp table t_subs on commit drop as
  select public.start_submission('00000000-0000-0000-0000-00000000a003', 'a2000000-0000-4000-8000-000000000006', 'x') as id;
select public.finish_submission((select id from t_subs), 'accepted', 1, 1, '[]', 5);
select public.finish_submission(public.start_submission('00000000-0000-0000-0000-00000000a003',
  'a2000000-0000-4000-8000-000000000006', 'again'), 'accepted', 1, 1, '[]', 5);
reset role;
select is((select sum(amount)::int from public.xp_ledger where user_id = '00000000-0000-0000-0000-00000000a003'
  and source_type = 'problem'), 60, 'a medium problem earns 60 XP once, even when solved twice');
select is((select count(*)::int from public.streak_days where user_id = '00000000-0000-0000-0000-00000000a003'
  and kind = 'active'), 2, 'new passes count streak days (the lesson alone does not)');

-- Browser roles cannot change XP ------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000a003","role":"authenticated"}';
select ok((select total_xp from public.user_stats) > 0, 'a learner can read their own stats');
select is((select count(*)::int from public.user_stats), 1, 'a learner cannot read other learners'' stats');
select is((select count(distinct user_id)::int from public.xp_ledger), 1, 'a learner reads only their own ledger');
select throws_ok($$ insert into public.xp_ledger (user_id, amount, source_type, idempotency_key)
  values ('00000000-0000-0000-0000-00000000a003', 100000, 'quiz', 'fake') $$, '42501', null,
  'a learner cannot add XP to the ledger');
select throws_ok($$ update public.user_stats set total_xp = 999999 $$, '42501', null,
  'a learner cannot change their totals');
select throws_ok($$ insert into public.user_medals (user_id, medal) values ('00000000-0000-0000-0000-00000000a003', 'gold') $$,
  '42501', null, 'a learner cannot give themselves a medal');
select throws_ok($$ update public.game_settings set value = '9999' where key = 'xp.quiz_passed' $$, '42501', null,
  'a learner cannot change game settings');
select throws_ok($$ select private.award_xp('00000000-0000-0000-0000-00000000a003', 500, 'quiz', null, null, 'k') $$,
  '42501', null, 'a learner cannot call award_xp');
select throws_ok($$ select private.record_streak_day('00000000-0000-0000-0000-00000000a003') $$,
  '42501', null, 'a learner cannot record streak days');
select throws_ok($$ select public.rebuild_user_stats('00000000-0000-0000-0000-00000000a003') $$,
  '42501', null, 'a learner cannot run a rebuild');
select is((select array_agg(username order by username) from public.leaderboard('all')), array['xp_one'],
  'the leaderboard lists only learners who opted in');
reset role;

set local role anon;
select throws_ok($$ select * from public.leaderboard('all') $$, '42501', null,
  'signed-out visitors cannot read the leaderboard');
reset role;

-- Account deletion still removes everything (users can delete their data) ---------------------------
select throws_ok($$ delete from public.xp_ledger where user_id = '00000000-0000-0000-0000-00000000a005' $$,
  '42501', 'table public.xp_ledger is append-only', 'a direct delete is refused while the account exists');
delete from auth.users where id = '00000000-0000-0000-0000-00000000a005';
select is((select count(*)::int from public.xp_ledger where user_id = '00000000-0000-0000-0000-00000000a005'), 0,
  'deleting the account removes its ledger rows');

select * from finish();
rollback;
