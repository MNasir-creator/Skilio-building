-- pgTAP: name search treats "_" and "%" as plain characters. Before, they were
-- deleted from what was typed, so "data_ann" was searched as "dataann" and a
-- username with an underscore could never be found. The privacy rules are
-- unchanged: switched-off people still never appear.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(10);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000b10', 'boss_b10@example.test'), -- client
  ('00000000-0000-0000-0000-000000000b11', 'data_ann@example.test'),
  ('00000000-0000-0000-0000-000000000b12', 'dataxann@example.test'),
  ('00000000-0000-0000-0000-000000000b13', 'data_off@example.test'); -- switched off
insert into public.profile_private (user_id, date_of_birth)
  select id, '1990-01-01' from auth.users where id::text like '00000000-0000-0000-0000-000000000b1_'
  on conflict (user_id) do update set date_of_birth = excluded.date_of_birth;
update public.profiles set onboarded_at = now(), username = split_part((select email from auth.users u where u.id = profiles.id), '@', 1)
 where id::text like '00000000-0000-0000-0000-000000000b1_';
update public.profiles set account_type = 'client' where id = '00000000-0000-0000-0000-000000000b10';

insert into public.portfolios (user_id, is_public, headline) values
  ('00000000-0000-0000-0000-000000000b11', true, 'Analyst at 100% effort'),
  ('00000000-0000-0000-0000-000000000b12', true, 'Analyst'),
  ('00000000-0000-0000-0000-000000000b13', false, 'Analyst');
insert into public.community_profiles (user_id, is_listed, headline) values
  ('00000000-0000-0000-0000-000000000b11', true, 'Analyst at 100% effort'),
  ('00000000-0000-0000-0000-000000000b12', true, 'Analyst'),
  ('00000000-0000-0000-0000-000000000b13', false, 'Analyst');

select is(private.contains_pattern(' a_b%c\ '), '%a\_b\%c\\%', 'wildcards in the typed text are escaped');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000b10","role":"authenticated"}';
-- Hire portal search
select is((select array_agg(username) from public.search_talent(p_query => 'data_ann')),
  array['data_ann'], 'a username with an underscore is found, and "_" is not a wildcard');
select is((select array_agg(username order by username) from public.search_talent(p_query => 'ann')),
  array['data_ann', 'dataxann'], 'part of a username finds everyone listed who has it');
select is((select array_agg(username) from public.search_talent(p_query => '100%')),
  array['data_ann'], '"%" matches only a real percent sign');
select is((select count(*)::int from public.search_talent(p_query => '%')), 1,
  '"%" alone is not "match everyone"');
select is((select count(*)::int from public.search_talent(p_query => 'data_off')), 0,
  'switched-off people are still never found by name');

-- Community search (adults) uses the same rule
select is((select array_agg(username) from public.community_search(p_query => 'data_ann')),
  array['data_ann'], 'community search finds a username with an underscore');
select is((select count(*)::int from public.community_search(p_query => '_')), 1,
  'community search: "_" alone matches only names that contain one');
select is((select count(*)::int from public.community_search(p_query => 'data_off')), 0,
  'community search: unlisted people are still never found');
reset role;

set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select throws_ok($$ select * from public.search_talent(p_query => 'data_ann') $$, '42501', null,
  'signed-out visitors still cannot search');
reset role;

select * from finish();
rollback;
