-- Hiring needs: what kind of talent a client is looking for. The Hire portal
-- uses it to show matching people first. Owner-only: nobody else reads it.
-- Only an active adult client account in good standing can save one.

-- Whether the signed-in user is an active adult client (answers only about oneself).
create or replace function private.me_active_client()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_active_client((select auth.uid()));
$$;
revoke execute on function private.me_active_client() from public, anon;
grant execute on function private.me_active_client() to authenticated;

create table public.client_hiring_needs (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  skills text[] not null default '{}'
    check (cardinality(skills) <= 8 and array_to_string(skills, ',') ~ '^([a-z0-9-]{1,40}(,[a-z0-9-]{1,40})*)?$'),
  min_level integer check (min_level is null or min_level between 1 and 100),
  job_status public.job_status,
  country text not null default '' check (char_length(country) <= 60),
  role_note text not null default '' check (char_length(role_note) <= 500),
  updated_at timestamptz not null default now()
);

create trigger client_hiring_needs_set_updated_at before update on public.client_hiring_needs
  for each row execute function private.set_updated_at();

alter table public.client_hiring_needs enable row level security;

revoke all on public.client_hiring_needs from anon, authenticated;
grant all on public.client_hiring_needs to service_role;
grant select, delete on public.client_hiring_needs to authenticated;
grant insert (user_id, skills, min_level, job_status, country, role_note) on public.client_hiring_needs to authenticated;
-- user_id is listed for upserts; the policy still pins it to the caller.
grant update (user_id, skills, min_level, job_status, country, role_note) on public.client_hiring_needs to authenticated;

create policy "client_hiring_needs: owner reads" on public.client_hiring_needs for select to authenticated
  using (user_id = (select auth.uid()));
create policy "client_hiring_needs: active client inserts own" on public.client_hiring_needs for insert to authenticated
  with check (user_id = (select auth.uid()) and private.me_active_client());
create policy "client_hiring_needs: active client updates own" on public.client_hiring_needs for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and private.me_active_client());
create policy "client_hiring_needs: owner deletes" on public.client_hiring_needs for delete to authenticated
  using (user_id = (select auth.uid()));

