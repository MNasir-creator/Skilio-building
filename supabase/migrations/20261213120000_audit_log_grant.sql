-- Trusted server code (service_role) writes the audit log through
-- src/server/audit.ts, but the table was created without grants for that role,
-- so every audit entry failed with "permission denied". Browsers still get no
-- access (no grants to anon or authenticated, RLS on, no policies), and the
-- table stays append-only through its existing triggers.
grant select, insert on public.audit_log to service_role;
