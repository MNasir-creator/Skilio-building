-- Phase 5: Premium. Plans, checkout sessions, payment events (verified and
-- idempotent), subscriptions, server-side premium checks, AI Tutor Plus usage
-- with caps, and certificates with public verification.
--
-- Rules (SPEC Phase 5, decisions 2026-11-30):
--   * Only trusted server code writes subscriptions, payment events, AI usage
--     and certificates. The browser can read its own rows, nothing else.
--   * Every provider event is stored once by (provider, event_id); a repeat
--     changes nothing. An event older than the last one applied to a
--     subscription never overwrites it (out-of-order delivery).
--   * Premium = an active subscription whose paid period has not ended.
--     Cancelling keeps Premium until the period ends; a failed payment
--     (past_due) or expiry ends it.
--   * AI Tutor Plus: Premium only, per-member daily and monthly message caps,
--     a site-wide monthly budget, hints before answers, never for hackathons.
--   * Certificates: Premium members claim one per finished course or verified
--     project; a unique code; public verification; admins can revoke.

insert into public.game_settings (key, value, description) values
  ('premium.price_monthly_cents', '900', 'Premium monthly price in US cents (test mode)'),
  ('premium.price_yearly_cents', '9000', 'Premium yearly price in US cents (test mode)'),
  ('ai.daily_messages', '30', 'AI Tutor Plus messages per member per day'),
  ('ai.monthly_messages', '300', 'AI Tutor Plus messages per member per month'),
  ('ai.monthly_budget_cents', '5000', 'Site-wide AI spending cap per month, in US cents'),
  ('ai.hints_before_answer', '2', 'Hints a member must ask for before a full answer on the same task')
on conflict (key) do nothing;

create type public.premium_plan as enum ('monthly', 'yearly');
create type public.subscription_status as enum ('active', 'past_due', 'canceled', 'expired');
create type public.checkout_status as enum ('open', 'completed', 'failed', 'expired');
create type public.certificate_kind as enum ('course', 'project');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.checkout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  provider text not null check (provider ~ '^[a-z]{2,20}$'),
  provider_session_id text not null check (char_length(provider_session_id) between 1 and 200),
  plan public.premium_plan not null,
  amount_cents integer not null check (amount_cents > 0),
  status public.checkout_status not null default 'open',
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '1 hour',
  unique (provider, provider_session_id)
);
create index checkout_sessions_user_idx on public.checkout_sessions (user_id, created_at desc);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  provider text not null check (provider ~ '^[a-z]{2,20}$'),
  provider_subscription_id text not null check (char_length(provider_subscription_id) between 1 and 200),
  provider_customer_id text check (char_length(provider_customer_id) <= 200),
  plan public.premium_plan not null,
  status public.subscription_status not null,
  current_period_end timestamptz not null,
  cancel_at_period_end boolean not null default false,
  last_event_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_subscription_id)
);
create index subscriptions_user_idx on public.subscriptions (user_id, status);

create table public.payment_events (
  id bigint generated always as identity primary key,
  provider text not null check (provider ~ '^[a-z]{2,20}$'),
  event_id text not null check (char_length(event_id) between 1 and 200),
  event_type text not null check (char_length(event_type) between 1 and 60),
  occurred_at timestamptz not null,
  payload jsonb not null default '{}'::jsonb check (pg_column_size(payload) <= 65536),
  result text not null check (char_length(result) <= 200),
  received_at timestamptz not null default now(),
  unique (provider, event_id)
);

create table public.ai_usage (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles (id) on delete cascade,
  context_kind text not null check (context_kind in ('lesson', 'problem', 'project')),
  context_id uuid not null,
  mode text not null check (mode in ('hint', 'answer')),
  cost_cents numeric(10, 4) not null default 0 check (cost_cents >= 0),
  created_at timestamptz not null default now()
);
create index ai_usage_user_idx on public.ai_usage (user_id, created_at desc);
create index ai_usage_month_idx on public.ai_usage (created_at);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$'),
  user_id uuid references public.profiles (id) on delete set null,
  holder_name text not null check (char_length(holder_name) between 1 and 100),
  kind public.certificate_kind not null,
  subject_id uuid not null,
  title text not null check (char_length(title) between 1 and 200),
  issued_at timestamptz not null default now(),
  revoked_at timestamptz,
  revoked_reason text check (char_length(revoked_reason) <= 500),
  unique (user_id, kind, subject_id)
);

-- History stays history.
create trigger payment_events_append_only before update on public.payment_events
  for each row execute function private.reject_modification();
create trigger ai_usage_append_only before update on public.ai_usage
  for each row execute function private.reject_modification();
create trigger subscriptions_set_updated_at before update on public.subscriptions
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- Premium status
-- ---------------------------------------------------------------------------
create or replace function private.is_premium(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(p_user is not null and exists (
    select 1 from public.subscriptions
     where user_id = p_user and status = 'active' and current_period_end > now()), false);
$$;

-- The caller's own Premium state (for pages).
create or replace function public.my_premium()
returns table (is_premium boolean, plan public.premium_plan, status public.subscription_status,
               current_period_end timestamptz, cancel_at_period_end boolean, subscription_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_premium((select auth.uid())), s.plan, s.status, s.current_period_end, s.cancel_at_period_end, s.id
    from (select 1) one
    left join lateral (
      select * from public.subscriptions
       where user_id = (select auth.uid())
       order by (status = 'active') desc, current_period_end desc limit 1) s on true;
$$;

-- ---------------------------------------------------------------------------
-- Checkout and payment events (service_role; the server verified the signature)
-- ---------------------------------------------------------------------------
create or replace function public.start_checkout(p_user uuid, p_provider text, p_session_id text, p_plan public.premium_plan)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not exists (select 1 from public.profiles where id = p_user and onboarded_at is not null) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if private.is_premium(p_user) then
    raise exception 'already_premium' using errcode = 'P0001';
  end if;
  insert into public.checkout_sessions (user_id, provider, provider_session_id, plan, amount_cents)
  values (p_user, p_provider, p_session_id, p_plan,
          private.setting_int(case p_plan when 'monthly' then 'premium.price_monthly_cents' else 'premium.price_yearly_cents' end))
  returning id into v_id;
  return v_id;
end;
$$;

-- Applies one normalized provider event. Returns what happened, once.
-- p: { session_id?, subscription_id, customer_id?, plan?, period_end? }
create or replace function public.apply_payment_event(
  p_provider text, p_event_id text, p_type text, p_occurred_at timestamptz, p jsonb
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_result text;
  s public.subscriptions;
  c public.checkout_sessions;
  v_period_end timestamptz := (p ->> 'period_end')::timestamptz;
begin
  -- Idempotency: one delivery of an event at a time; a repeat changes nothing.
  perform pg_advisory_xact_lock(hashtext('payment_event:' || p_provider || ':' || p_event_id));
  if exists (select 1 from public.payment_events where provider = p_provider and event_id = p_event_id) then
    return 'duplicate';
  end if;

  if p_type = 'checkout.completed' then
    select * into c from public.checkout_sessions
     where provider = p_provider and provider_session_id = p ->> 'session_id' for update;
    if c.id is null then
      v_result := 'unknown_session';
    elsif c.status <> 'open' then
      v_result := 'session_already_' || c.status::text;
    else
      update public.checkout_sessions set status = 'completed' where id = c.id;
      insert into public.subscriptions (user_id, provider, provider_subscription_id, provider_customer_id, plan, status,
                                        current_period_end, last_event_at)
      values (c.user_id, p_provider, p ->> 'subscription_id', p ->> 'customer_id', c.plan, 'active',
              coalesce(v_period_end, now() + case c.plan when 'monthly' then interval '1 month' else interval '1 year' end),
              p_occurred_at)
      on conflict (provider, provider_subscription_id) do nothing;
      v_result := 'activated';
    end if;
  elsif p_type = 'checkout.failed' then
    update public.checkout_sessions set status = 'failed'
     where provider = p_provider and provider_session_id = p ->> 'session_id' and status = 'open';
    v_result := case when found then 'checkout_failed' else 'unknown_session' end;
  elsif p_type in ('subscription.renewed', 'payment.failed', 'subscription.canceled',
                   'subscription.resumed', 'subscription.expired') then
    select * into s from public.subscriptions
     where provider = p_provider and provider_subscription_id = p ->> 'subscription_id' for update;
    if s.id is null then
      v_result := 'unknown_subscription';
    elsif p_occurred_at < s.last_event_at then
      -- Out of order: a newer event already decided this subscription.
      v_result := 'stale';
    elsif s.status = 'expired' then
      v_result := 'already_expired';
    else
      if p_type = 'subscription.renewed' then
        update public.subscriptions set status = 'active', current_period_end = coalesce(v_period_end, current_period_end),
               cancel_at_period_end = false, last_event_at = p_occurred_at where id = s.id;
        v_result := 'renewed';
      elsif p_type = 'payment.failed' then
        update public.subscriptions set status = 'past_due', last_event_at = p_occurred_at where id = s.id;
        v_result := 'past_due';
      elsif p_type = 'subscription.canceled' then
        -- Paid time is kept: Premium continues until the period ends.
        update public.subscriptions set cancel_at_period_end = true,
               status = case when status = 'active' then 'active' else 'canceled' end::public.subscription_status,
               last_event_at = p_occurred_at where id = s.id;
        v_result := 'cancel_at_period_end';
      elsif p_type = 'subscription.resumed' then
        update public.subscriptions set cancel_at_period_end = false, last_event_at = p_occurred_at where id = s.id;
        v_result := 'resumed';
      else
        update public.subscriptions set status = 'expired', cancel_at_period_end = false,
               current_period_end = least(current_period_end, p_occurred_at), last_event_at = p_occurred_at
         where id = s.id;
        v_result := 'expired';
      end if;
    end if;
  else
    v_result := 'ignored';
  end if;

  -- Recorded once, with what it did (the unique key is the last guard).
  insert into public.payment_events (provider, event_id, event_type, occurred_at, payload, result)
  values (p_provider, p_event_id, p_type, p_occurred_at, coalesce(p, '{}'::jsonb), v_result);
  return v_result;
end;
$$;

-- The member's own active subscription id, for a cancel request to the provider.
create or replace function public.subscription_for_cancel(p_user uuid)
returns table (provider text, provider_subscription_id text)
language sql
stable
security definer
set search_path = ''
as $$
  select provider, provider_subscription_id from public.subscriptions
   where user_id = p_user and status = 'active' and not cancel_at_period_end and current_period_end > now()
   order by current_period_end desc limit 1;
$$;

-- ---------------------------------------------------------------------------
-- AI Tutor Plus: reserve one message under every cap, or refuse
-- ---------------------------------------------------------------------------
create or replace function public.reserve_ai_message(
  p_user uuid, p_context_kind text, p_context_id uuid, p_mode text, p_cost_cents numeric
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id bigint;
  v_hints integer;
begin
  if not private.is_premium(p_user) then
    raise exception 'premium_required' using errcode = '42501';
  end if;
  if p_context_kind not in ('lesson', 'problem', 'project') or p_mode not in ('hint', 'answer') then
    raise exception 'invalid_request' using errcode = 'invalid_parameter_value';
  end if;
  -- Never during a hackathon: entries and contributions for hackathons are off limits.
  if p_context_kind = 'project' and exists (select 1 from public.hackathons where id = p_context_id) then
    raise exception 'tutor_off_for_hackathons' using errcode = '42501';
  end if;
  -- One member at a time, so parallel requests cannot slip past a cap.
  perform pg_advisory_xact_lock(hashtext('ai_usage:' || p_user::text));
  perform pg_advisory_xact_lock(hashtext('ai_usage:site'));
  if (select count(*) from public.ai_usage where user_id = p_user and created_at >= date_trunc('day', now()))
       >= private.setting_int('ai.daily_messages') then
    raise exception 'daily_limit' using errcode = 'P0001';
  end if;
  if (select count(*) from public.ai_usage where user_id = p_user and created_at >= date_trunc('month', now()))
       >= private.setting_int('ai.monthly_messages') then
    raise exception 'monthly_limit' using errcode = 'P0001';
  end if;
  if coalesce((select sum(cost_cents) from public.ai_usage where created_at >= date_trunc('month', now())), 0) + p_cost_cents
       > private.setting_int('ai.monthly_budget_cents') then
    raise exception 'site_budget_reached' using errcode = 'P0001';
  end if;
  if p_mode = 'answer' then
    select count(*) into v_hints from public.ai_usage
     where user_id = p_user and context_kind = p_context_kind and context_id = p_context_id and mode = 'hint';
    if v_hints < private.setting_int('ai.hints_before_answer') then
      raise exception 'hints_first' using errcode = 'P0001';
    end if;
  end if;
  insert into public.ai_usage (user_id, context_kind, context_id, mode, cost_cents)
  values (p_user, p_context_kind, p_context_id, p_mode, greatest(p_cost_cents, 0))
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.my_ai_usage()
returns table (today integer, this_month integer, daily_limit integer, monthly_limit integer)
language sql
stable
security definer
set search_path = ''
as $$
  select (select count(*)::int from public.ai_usage where user_id = (select auth.uid()) and created_at >= date_trunc('day', now())),
         (select count(*)::int from public.ai_usage where user_id = (select auth.uid()) and created_at >= date_trunc('month', now())),
         private.setting_int('ai.daily_messages'), private.setting_int('ai.monthly_messages');
$$;

-- ---------------------------------------------------------------------------
-- Certificates
-- ---------------------------------------------------------------------------
create or replace function private.certificate_code()
returns text
language sql
volatile
set search_path = ''
as $$
  -- 12 characters from an alphabet without 0/O and 1/I, e.g. K7QM-3XRA-9FTD.
  select string_agg(part, '-') from (
    select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', (get_byte(b, i) % 32) + 1, 1), '' order by i) as part
      from (select extensions.gen_random_bytes(12) as b) r, generate_series(0, 11) i
     group by i / 4 order by i / 4) parts;
$$;

create or replace function public.issue_certificate(p_user uuid, p_kind public.certificate_kind, p_subject uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_title text;
  v_code text;
  v_name text;
begin
  if not private.is_premium(p_user) then
    raise exception 'premium_required' using errcode = '42501';
  end if;
  select code into v_code from public.certificates where user_id = p_user and kind = p_kind and subject_id = p_subject;
  if v_code is not null then
    return v_code;
  end if;
  if p_kind = 'course' then
    select co.title into v_title from public.courses co
     where co.id = p_subject
       and exists (select 1 from public.modules m join public.lessons l on l.module_id = m.id
                    where m.course_id = co.id and l.status = 'published')
       and not exists (select 1 from public.modules m join public.lessons l on l.module_id = m.id
                        where m.course_id = co.id and l.status = 'published'
                          and not exists (select 1 from public.lesson_completions lc
                                           where lc.lesson_id = l.id and lc.user_id = p_user));
  else
    select pr.title into v_title from public.project_completions pc join public.projects pr on pr.id = pc.project_id
     where pc.user_id = p_user and pc.project_id = p_subject;
  end if;
  if v_title is null then
    raise exception 'not_completed' using errcode = 'P0001';
  end if;
  select coalesce(display_name, username) into v_name from public.profiles where id = p_user;
  loop
    v_code := private.certificate_code();
    begin
      insert into public.certificates (code, user_id, holder_name, kind, subject_id, title)
      values (v_code, p_user, v_name, p_kind, p_subject, v_title);
      return v_code;
    exception when unique_violation then
      -- Same certificate claimed twice at once: return the one that won.
      select code into v_code from public.certificates where user_id = p_user and kind = p_kind and subject_id = p_subject;
      if v_code is not null then
        return v_code;
      end if;
    end;
  end loop;
  return null;  -- not reached: the loop returns a code
end;
$$;

-- Public: what a certificate says, for anyone who has its code.
create or replace function public.verify_certificate(p_code text)
returns table (code text, holder_name text, kind public.certificate_kind, title text, issued_at timestamptz,
               revoked boolean, revoked_at timestamptz, revoked_reason text)
language sql
stable
security definer
set search_path = ''
as $$
  select c.code, c.holder_name, c.kind, c.title, c.issued_at, c.revoked_at is not null, c.revoked_at, c.revoked_reason
    from public.certificates c
   where c.code = upper(btrim(p_code));
$$;

create or replace function public.revoke_certificate(p_admin uuid, p_code text, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid;
begin
  if not private.is_admin(p_admin) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  update public.certificates set revoked_at = now(), revoked_reason = left(coalesce(btrim(p_reason), ''), 500)
   where code = upper(btrim(p_code)) and revoked_at is null
  returning user_id into v_user;
  if not found then
    raise exception 'certificate_not_found' using errcode = 'P0002';
  end if;
  if v_user is not null then
    perform private.notify(v_user, 'certificate', 'A certificate of yours was revoked',
                           left(coalesce(btrim(p_reason), ''), 500), '/certificates');
  end if;
  insert into public.audit_log (actor_id, action, target_type, target_id, details)
  values (p_admin, 'certificate.revoke', 'certificate', upper(btrim(p_code)),
          jsonb_build_object('reason', left(coalesce(btrim(p_reason), ''), 500)));
end;
$$;

-- ---------------------------------------------------------------------------
-- RLS and grants
-- ---------------------------------------------------------------------------
alter table public.checkout_sessions enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payment_events enable row level security;
alter table public.ai_usage enable row level security;
alter table public.certificates enable row level security;

revoke all on public.checkout_sessions, public.subscriptions, public.payment_events, public.ai_usage, public.certificates
  from anon, authenticated;
grant all on public.checkout_sessions, public.subscriptions, public.payment_events, public.ai_usage, public.certificates
  to service_role;

grant select on public.checkout_sessions, public.subscriptions, public.ai_usage, public.certificates to authenticated;
create policy "checkout_sessions: owner reads" on public.checkout_sessions for select to authenticated
  using (user_id = (select auth.uid()));
create policy "subscriptions: owner reads" on public.subscriptions for select to authenticated
  using (user_id = (select auth.uid()));
create policy "ai_usage: owner reads" on public.ai_usage for select to authenticated
  using (user_id = (select auth.uid()));
create policy "certificates: owner reads" on public.certificates for select to authenticated
  using (user_id = (select auth.uid()));
-- payment_events: no browser access at all.

revoke execute on function
  public.my_premium(), public.start_checkout(uuid, text, text, public.premium_plan),
  public.apply_payment_event(text, text, text, timestamptz, jsonb), public.subscription_for_cancel(uuid),
  public.reserve_ai_message(uuid, text, uuid, text, numeric), public.my_ai_usage(),
  public.issue_certificate(uuid, public.certificate_kind, uuid), public.verify_certificate(text),
  public.revoke_certificate(uuid, text, text)
  from public, anon, authenticated;
grant execute on function
  public.my_premium(), public.start_checkout(uuid, text, text, public.premium_plan),
  public.apply_payment_event(text, text, text, timestamptz, jsonb), public.subscription_for_cancel(uuid),
  public.reserve_ai_message(uuid, text, uuid, text, numeric), public.my_ai_usage(),
  public.issue_certificate(uuid, public.certificate_kind, uuid), public.verify_certificate(text),
  public.revoke_certificate(uuid, text, text)
  to service_role;
grant execute on function public.my_premium(), public.my_ai_usage() to authenticated;
grant execute on function public.verify_certificate(text) to anon, authenticated;
revoke execute on function private.certificate_code() from public, anon, authenticated;
