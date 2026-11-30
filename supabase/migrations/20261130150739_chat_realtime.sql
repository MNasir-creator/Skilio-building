-- Live team chat: make sure new team messages are published to Supabase Realtime.
-- The previous migration only added the table when the publication already
-- existed; on a fresh local stack it may not exist yet when migrations run.
-- This creates it when missing and adds the table once (safe to run anywhere).
do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
  if not exists (
    select 1 from pg_publication_tables
     where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'team_messages'
  ) then
    alter publication supabase_realtime add table public.team_messages;
  end if;
end;
$$;
