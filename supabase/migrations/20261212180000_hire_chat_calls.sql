-- Client and learner talk on the site: messages and one-to-one video calls on
-- an accepted hire request.
--
-- Rules:
--   * Only the client and the learner of the request read its messages and calls.
--   * Writing goes through service_role functions that re-check the request is
--     accepted, neither side blocked the other and neither is suspended.
--     A finished request keeps its messages readable but closes new ones.
--   * Video calls are peer to peer (WebRTC). The database only carries the
--     call offer and answer between the two browsers; no audio or video passes
--     through it. Offers and answers hold network addresses, so they are wiped
--     as soon as a call stops.
--   * One live call per request. Starting a new call replaces a stuck one.
--   * When a request stops being accepted (finished, withdrawn), when one side
--     blocks the other, or when either side's hiring is suspended, live calls end.

create type public.hire_call_status as enum ('ringing', 'active', 'ended', 'declined', 'missed', 'failed');

create table public.hire_messages (
  id bigint generated always as identity primary key,
  request_id uuid not null references public.hire_requests (id) on delete cascade,
  sender_id uuid references public.profiles (id) on delete set null,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index hire_messages_request_idx on public.hire_messages (request_id, id);
create index hire_messages_sender_idx on public.hire_messages (sender_id);

create table public.hire_calls (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.hire_requests (id) on delete cascade,
  caller_id uuid not null references public.profiles (id) on delete cascade,
  callee_id uuid not null references public.profiles (id) on delete cascade,
  status public.hire_call_status not null default 'ringing',
  offer text check (offer is null or char_length(offer) between 10 and 20000),
  answer text check (answer is null or char_length(answer) between 10 and 20000),
  created_at timestamptz not null default now(),
  answered_at timestamptz,
  ended_at timestamptz,
  check (caller_id <> callee_id)
);
create index hire_calls_request_idx on public.hire_calls (request_id, created_at desc);
create index hire_calls_caller_idx on public.hire_calls (caller_id);
create index hire_calls_callee_idx on public.hire_calls (callee_id);
create unique index hire_calls_one_live on public.hire_calls (request_id) where status in ('ringing', 'active');

-- Helpers ---------------------------------------------------------------------

create or replace function private.is_hire_party(p_request uuid, p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_user is not null and exists (
    select 1 from public.hire_requests where id = p_request and p_user in (client_id, learner_id));
$$;

-- The request row, if p_user may talk on it now. Raises otherwise.
create or replace function private.open_hire_request(p_user uuid, p_request uuid)
returns public.hire_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.hire_requests;
begin
  select * into r from public.hire_requests where id = p_request for update;
  if r.id is null or p_user is null or p_user not in (r.client_id, r.learner_id) then
    raise exception 'request_not_found' using errcode = 'P0002';
  end if;
  if r.status <> 'accepted' then
    raise exception 'request_not_open' using errcode = 'P0001';
  end if;
  if private.is_blocked_between(r.client_id, r.learner_id)
     or private.hiring_suspended(r.client_id) or private.hiring_suspended(r.learner_id) then
    raise exception 'blocked' using errcode = '42501';
  end if;
  return r;
end;
$$;

-- Messages --------------------------------------------------------------------

create or replace function public.send_hire_message(p_user uuid, p_request uuid, p_body text)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.hire_requests;
  v_other uuid;
  v_id bigint;
  v_link text := '/requests/' || p_request::text;
begin
  r := private.open_hire_request(p_user, p_request);
  if char_length(btrim(coalesce(p_body, ''))) not between 1 and 2000 then
    raise exception 'invalid_message' using errcode = 'invalid_parameter_value';
  end if;
  v_other := case when r.client_id = p_user then r.learner_id else r.client_id end;
  insert into public.hire_messages (request_id, sender_id, body)
  values (r.id, p_user, btrim(p_body))
  returning id into v_id;
  -- One unread notification per conversation, not one per message.
  if not exists (select 1 from public.notifications
                  where user_id = v_other and kind = 'hire_message' and link = v_link and read_at is null) then
    perform private.notify(v_other, 'hire_message', 'New message from ' || private.display_name(p_user), r.title, v_link);
  end if;
  return v_id;
end;
$$;

-- Opening the conversation marks its message and call notifications read.
create or replace function public.mark_hire_chat_read(p_request uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.notifications set read_at = now()
   where user_id = (select auth.uid()) and kind in ('hire_message', 'hire_call') and read_at is null
     and link = '/requests/' || p_request::text;
$$;

-- Calls -----------------------------------------------------------------------

-- Wipes connection details and closes a call.
create or replace function private.close_hire_call(p_call uuid, p_status public.hire_call_status)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.hire_calls
     set status = p_status, ended_at = now(), offer = null, answer = null
   where id = p_call and status in ('ringing', 'active');
$$;

create or replace function public.start_hire_call(p_user uuid, p_request uuid, p_offer text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.hire_requests;
  v_other uuid;
  v_live public.hire_calls;
  v_id uuid;
  v_link text := '/requests/' || p_request::text;
begin
  r := private.open_hire_request(p_user, p_request);
  if char_length(coalesce(p_offer, '')) not between 10 and 20000 then
    raise exception 'invalid_offer' using errcode = 'invalid_parameter_value';
  end if;
  v_other := case when r.client_id = p_user then r.learner_id else r.client_id end;
  -- A new call replaces a live one (a closed tab can leave one behind).
  for v_live in select * from public.hire_calls where request_id = r.id and status in ('ringing', 'active') loop
    perform private.close_hire_call(v_live.id, case when v_live.status = 'ringing' then 'missed' else 'ended' end::public.hire_call_status);
  end loop;
  insert into public.hire_calls (request_id, caller_id, callee_id, offer)
  values (r.id, p_user, v_other, p_offer)
  returning id into v_id;
  if not exists (select 1 from public.notifications
                  where user_id = v_other and kind = 'hire_call' and link = v_link and read_at is null) then
    perform private.notify(v_other, 'hire_call', 'Video call from ' || private.display_name(p_user), r.title, v_link);
  end if;
  return v_id;
end;
$$;

-- Returns true when the call is now live. A late answer closes the call as
-- missed and returns false (raising would roll the close back).
create or replace function public.answer_hire_call(p_user uuid, p_call uuid, p_answer text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  c public.hire_calls;
begin
  select * into c from public.hire_calls where id = p_call for update;
  if c.id is null or c.callee_id is distinct from p_user then
    raise exception 'call_not_found' using errcode = 'P0002';
  end if;
  perform private.open_hire_request(p_user, c.request_id);
  if c.status <> 'ringing' then
    raise exception 'call_over' using errcode = 'P0001';
  end if;
  if c.created_at < now() - interval '60 seconds' then
    perform private.close_hire_call(c.id, 'missed');
    return false;
  end if;
  if char_length(coalesce(p_answer, '')) not between 10 and 20000 then
    raise exception 'invalid_offer' using errcode = 'invalid_parameter_value';
  end if;
  update public.hire_calls set status = 'active', answer = p_answer, answered_at = now() where id = c.id;
  return true;
end;
$$;

-- Either side hangs up. A ringing call the callee refuses is "declined"; one the
-- caller cancels (or nobody answered) is "missed". p_reason tells why a ringing
-- call stopped when it was not a refusal: 'timeout' (nobody answered in time)
-- gives "missed", 'media' (the callee's camera or microphone failed) gives
-- "failed". Ending a finished call is a no-op.
create or replace function public.end_hire_call(p_user uuid, p_call uuid, p_reason text default null)
returns public.hire_call_status
language plpgsql
security definer
set search_path = ''
as $$
declare
  c public.hire_calls;
  v_status public.hire_call_status;
begin
  select * into c from public.hire_calls where id = p_call for update;
  if c.id is null or p_user is null or p_user not in (c.caller_id, c.callee_id) then
    raise exception 'call_not_found' using errcode = 'P0002';
  end if;
  if c.status not in ('ringing', 'active') then
    return c.status;
  end if;
  if p_reason is not null and p_reason not in ('timeout', 'media') then
    raise exception 'invalid_reason' using errcode = 'invalid_parameter_value';
  end if;
  v_status := case
    when c.status = 'active' then 'ended'
    when p_reason = 'media' then 'failed'
    when p_reason = 'timeout' or p_user <> c.callee_id then 'missed'
    else 'declined' end::public.hire_call_status;
  perform private.close_hire_call(c.id, v_status);
  return v_status;
end;
$$;

-- A request that stops being accepted ends its live calls.
create or replace function private.hire_request_closed_ends_calls()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_call uuid;
begin
  if new.status <> 'accepted' and old.status = 'accepted' then
    for v_call in select id from public.hire_calls where request_id = new.id and status in ('ringing', 'active') loop
      perform private.close_hire_call(v_call, 'ended');
    end loop;
  end if;
  return new;
end;
$$;

create trigger hire_requests_end_calls after update of status on public.hire_requests
  for each row execute function private.hire_request_closed_ends_calls();

-- Blocking ends live calls between the two people at once. block_user only
-- closes pending requests, so accepted ones would otherwise keep a call going.
create or replace function private.block_ends_calls()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_call uuid;
begin
  for v_call in select id from public.hire_calls
                 where status in ('ringing', 'active')
                   and ((caller_id = new.blocker_id and callee_id = new.blocked_id)
                     or (caller_id = new.blocked_id and callee_id = new.blocker_id)) loop
    perform private.close_hire_call(v_call, 'ended');
  end loop;
  return new;
end;
$$;

create trigger blocks_end_calls after insert on public.blocks
  for each row execute function private.block_ends_calls();

-- A hiring suspension ends every live call of that person.
create or replace function private.suspension_ends_calls()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_call uuid;
begin
  if new.suspended and (tg_op = 'INSERT' or not old.suspended) then
    for v_call in select id from public.hire_calls
                   where status in ('ringing', 'active') and new.user_id in (caller_id, callee_id) loop
      perform private.close_hire_call(v_call, 'ended');
    end loop;
  end if;
  return new;
end;
$$;

create trigger hiring_restrictions_end_calls after insert or update of suspended on public.hiring_restrictions
  for each row execute function private.suspension_ends_calls();

-- Realtime --------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
  if not exists (select 1 from pg_publication_tables
                  where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'hire_messages') then
    alter publication supabase_realtime add table public.hire_messages;
  end if;
  if not exists (select 1 from pg_publication_tables
                  where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'hire_calls') then
    alter publication supabase_realtime add table public.hire_calls;
  end if;
end;
$$;

-- RLS and grants --------------------------------------------------------------
alter table public.hire_messages enable row level security;
alter table public.hire_calls enable row level security;

revoke all on public.hire_messages, public.hire_calls from anon, authenticated;
grant all on public.hire_messages, public.hire_calls to service_role;

grant select on public.hire_messages to authenticated;
create policy "hire_messages: the two sides read" on public.hire_messages for select to authenticated
  using (private.is_hire_party(request_id, (select auth.uid())));

grant select on public.hire_calls to authenticated;
create policy "hire_calls: the two sides read" on public.hire_calls for select to authenticated
  using ((select auth.uid()) in (caller_id, callee_id));

-- Functions -------------------------------------------------------------------
revoke execute on function private.is_hire_party(uuid, uuid), private.open_hire_request(uuid, uuid),
  private.close_hire_call(uuid, public.hire_call_status), private.hire_request_closed_ends_calls(),
  private.block_ends_calls(), private.suspension_ends_calls()
  from public, anon, authenticated;
grant execute on function private.is_hire_party(uuid, uuid) to authenticated;

revoke execute on function
  public.send_hire_message(uuid, uuid, text), public.mark_hire_chat_read(uuid),
  public.start_hire_call(uuid, uuid, text), public.answer_hire_call(uuid, uuid, text),
  public.end_hire_call(uuid, uuid, text)
  from public, anon, authenticated;
grant execute on function
  public.send_hire_message(uuid, uuid, text), public.mark_hire_chat_read(uuid),
  public.start_hire_call(uuid, uuid, text), public.answer_hire_call(uuid, uuid, text),
  public.end_hire_call(uuid, uuid, text)
  to service_role;
grant execute on function public.mark_hire_chat_read(uuid) to authenticated;
