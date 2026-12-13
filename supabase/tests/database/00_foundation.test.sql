-- pgTAP tests for the Phase 0 foundation migration.
-- Run: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(19);

-- RLS guard -----------------------------------------------------------------
select is_empty(
  $$ select * from private.tables_without_rls() $$,
  'every table in public and private has row level security enabled'
);

-- Audit log: browser roles have no access ------------------------------------
set local role anon;
select throws_ok($$ select * from public.audit_log $$, '42501', null, 'anon cannot read audit_log');
select throws_ok(
  $$ insert into public.audit_log (action) values ('x') $$, '42501', null,
  'anon cannot write audit_log'
);
reset role;

set local role authenticated;
select throws_ok($$ select * from public.audit_log $$, '42501', null, 'authenticated cannot read audit_log');
select throws_ok(
  $$ insert into public.audit_log (action) values ('x') $$, '42501', null,
  'authenticated cannot write audit_log'
);
reset role;

-- Trusted server code (service_role) can write and read it --------------------
set local role service_role;
select lives_ok(
  $$ insert into public.audit_log (action, target_type, target_id) values ('test.server', 'test', '2') $$,
  'service_role can write audit_log'
);
select is((select count(*)::int from public.audit_log where action = 'test.server'), 1, 'service_role can read audit_log');
reset role;

-- Audit log is append-only, even for the owner role --------------------------
insert into public.audit_log (action, target_type, target_id) values ('test.created', 'test', '1');
select is((select count(*)::int from public.audit_log where action = 'test.created'), 1, 'insert works');
select throws_ok(
  $$ update public.audit_log set action = 'tampered' $$, '42501', null, 'audit_log rows cannot be updated'
);
select throws_ok($$ delete from public.audit_log $$, '42501', null, 'audit_log rows cannot be deleted');
select throws_ok($$ truncate public.audit_log $$, '42501', null, 'audit_log cannot be truncated');

-- Rate limits ----------------------------------------------------------------
set local role authenticated;
select throws_ok($$ select * from public.rate_limits $$, '42501', null, 'authenticated cannot read rate_limits');
select throws_ok(
  $$ select public.consume_rate_limit('k', 5, 60) $$, '42501', null,
  'authenticated cannot call consume_rate_limit'
);
reset role;

set local role anon;
select throws_ok(
  $$ select public.consume_rate_limit('k', 5, 60) $$, '42501', null,
  'anon cannot call consume_rate_limit'
);
reset role;

set local role service_role;
select ok(public.consume_rate_limit('test:user-1', 2, 60), '1st call within limit');
select ok(public.consume_rate_limit('test:user-1', 2, 60), '2nd call within limit');
select ok(not public.consume_rate_limit('test:user-1', 2, 60), '3rd call is blocked');
select ok(public.consume_rate_limit('test:user-2', 2, 60), 'limits are per key');
select throws_ok(
  $$ select public.consume_rate_limit('k', 0, 60) $$, '22023', null, 'rejects invalid limits'
);
reset role;

select * from finish();
rollback;
