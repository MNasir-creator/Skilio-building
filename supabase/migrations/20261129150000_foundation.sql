-- Phase 0 foundation: private helper schema, audit log, rate limits, RLS guard.
-- Rule: every table gets Row Level Security. Tables with no policies are
-- reachable only by trusted server code (secret key) or SECURITY DEFINER functions.

-- ---------------------------------------------------------------------------
-- Private schema: internal helpers, never exposed through the Data API.
-- ---------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

-- Raise on UPDATE / DELETE / TRUNCATE. Reused for every append-only table
-- (audit_log now; xp_ledger and others in later phases).
create or replace function private.reject_modification()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'table %.% is append-only', tg_table_schema, tg_table_name
    using errcode = 'insufficient_privilege';
end;
$$;

-- Lists tables that do NOT have RLS enabled. Used by tests and CI.
create or replace function private.tables_without_rls()
returns table (table_schema text, table_name text)
language sql
stable
set search_path = ''
as $$
  select n.nspname::text, c.relname::text
  from pg_catalog.pg_class c
  join pg_catalog.pg_namespace n on n.oid = c.relnamespace
  where c.relkind in ('r', 'p')
    and n.nspname in ('public', 'private')
    and not c.relrowsecurity
  order by 1, 2;
$$;

-- ---------------------------------------------------------------------------
-- Audit log (append-only). Admin actions, role grants, setting changes, etc.
-- ---------------------------------------------------------------------------
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null check (char_length(action) between 1 and 100),
  target_type text check (char_length(target_type) <= 100),
  target_id text check (char_length(target_id) <= 200),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

comment on table public.audit_log is
  'Append-only record of privileged actions. Written by trusted server code only.';

create index audit_log_actor_idx on public.audit_log (actor_id, created_at desc);
create index audit_log_target_idx on public.audit_log (target_type, target_id);

alter table public.audit_log enable row level security;
-- No policies: browser clients can neither read nor write. Admin read access
-- is added in Phase 1 once the roles table exists.
revoke all on public.audit_log from anon, authenticated;

create trigger audit_log_no_update_delete
  before update or delete on public.audit_log
  for each row execute function private.reject_modification();
create trigger audit_log_no_truncate
  before truncate on public.audit_log
  for each statement execute function private.reject_modification();

-- ---------------------------------------------------------------------------
-- Rate limits (fixed window, stored in Postgres: no extra paid service).
-- ---------------------------------------------------------------------------
create table public.rate_limits (
  key text not null check (char_length(key) between 1 and 200),
  window_start timestamptz not null,
  count integer not null default 0 check (count >= 0),
  primary key (key, window_start)
);

comment on table public.rate_limits is
  'Counters for consume_rate_limit(). Internal; not readable by users.';

alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;

-- Returns true if the action is allowed, false if the limit is exceeded.
-- Example key: 'submit:' || user_id. Called only by trusted server code.
create or replace function public.consume_rate_limit(
  p_key text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_window timestamptz;
  v_count integer;
begin
  if p_key is null or p_limit is null or p_limit < 1
     or p_window_seconds is null or p_window_seconds < 1 then
    raise exception 'invalid rate limit arguments' using errcode = 'invalid_parameter_value';
  end if;

  v_window := to_timestamp(
    floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds
  );

  insert into public.rate_limits as r (key, window_start, count)
  values (p_key, v_window, 1)
  on conflict (key, window_start) do update set count = r.count + 1
  returning r.count into v_count;

  return v_count <= p_limit;
end;
$$;

revoke execute on function public.consume_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, integer, integer)
  to service_role;

-- Old windows are useless after they end. Scheduled cleanup arrives with
-- pg_cron in Phase 1; this helper can be called manually until then.
create or replace function private.prune_rate_limits(p_older_than interval default interval '1 day')
returns integer
language sql
set search_path = ''
as $$
  with deleted as (
    delete from public.rate_limits where window_start < now() - p_older_than returning 1
  )
  select count(*)::integer from deleted;
$$;

revoke execute on all functions in schema private from public, anon, authenticated;
