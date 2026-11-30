-- Phase 6: business leads (Premium). Entered by admins only (no import, no
-- scraping), each with its source, lawful basis, date checked and expiry;
-- reviewed before publishing; per-member monthly view limits; an access log of
-- every view; a public removal request that hides a matching lead at once.
--
-- Rules (SPEC Phase 6, decisions 2026-12-01):
--   * Only Premium members can search leads or open one; contact details come
--     only from view_lead(), which checks Premium and the monthly limit and
--     logs the view.
--   * Listed = approved, not expired (checked against today's date), not removed
--     or on hold for a removal request.
--   * The access log is append-only and readable by admins only.
--   * Anyone can file a removal request. If it matches a lead's contact email or
--     website, the lead is hidden immediately; an admin then confirms or restores.
--     The requester is never told whether a lead matched.

insert into public.game_settings (key, value, description) values
  ('leads.monthly_views', '50', 'Different leads a Premium member can open per month'),
  ('leads.removal_days', '7', 'Days an admin has to process a removal request')
on conflict (key) do nothing;

create type public.lead_basis as enum ('consent', 'contract', 'legitimate_interest', 'public_record');
create type public.lead_review as enum ('pending', 'approved', 'rejected');
create type public.removal_status as enum ('pending', 'removed', 'rejected');

create table public.lead_listings (
  id uuid primary key default gen_random_uuid(),
  business_name text not null check (char_length(btrim(business_name)) between 2 and 120),
  industry text not null check (char_length(btrim(industry)) between 2 and 60),
  city text not null default '' check (char_length(city) <= 60),
  country text not null check (char_length(btrim(country)) between 2 and 60),
  summary text not null default '' check (char_length(summary) <= 1000),
  website text check (website is null or (website ~ '^https://[^\s<>"]+$' and char_length(website) <= 200)),
  contact_name text not null default '' check (char_length(contact_name) <= 100),
  contact_email text check (contact_email is null or (contact_email ~ '^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$' and char_length(contact_email) <= 254)),
  contact_phone text check (contact_phone is null or contact_phone ~ '^\+?[0-9 ()-]{6,24}$'),
  -- Where it came from and why we may share it (required for every listing).
  source text not null check (char_length(btrim(source)) between 3 and 300),
  lawful_basis public.lead_basis not null,
  basis_details text not null check (char_length(btrim(basis_details)) between 3 and 1000),
  checked_on date not null,
  expires_on date not null,
  review public.lead_review not null default 'pending',
  on_hold boolean not null default false,   -- a removal request is waiting
  removed_at timestamptz,
  is_sample boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  reviewed_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (expires_on > checked_on),
  check (contact_email is not null or contact_phone is not null or website is not null)
);
create index lead_listings_listed_idx on public.lead_listings (industry, country) where review = 'approved' and removed_at is null;

create table public.lead_access_log (
  id bigint generated always as identity primary key,
  lead_id uuid references public.lead_listings (id) on delete set null,
  user_id uuid references public.profiles (id) on delete set null,
  counted boolean not null,             -- false when the member had opened it already this month
  viewed_at timestamptz not null default now()
);
create index lead_access_log_user_idx on public.lead_access_log (user_id, viewed_at desc);
create index lead_access_log_lead_idx on public.lead_access_log (lead_id, viewed_at desc);

create table public.lead_removal_requests (
  id uuid primary key default gen_random_uuid(),
  requester_name text not null check (char_length(btrim(requester_name)) between 2 and 100),
  requester_email text not null check (requester_email ~ '^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$' and char_length(requester_email) <= 254),
  business_name text not null default '' check (char_length(business_name) <= 120),
  website text not null default '' check (char_length(website) <= 200),
  details text not null default '' check (char_length(details) <= 2000),
  matched_lead_ids uuid[] not null default '{}',
  status public.removal_status not null default 'pending',
  due_at timestamptz not null,
  processed_at timestamptz,
  processed_by uuid references auth.users (id) on delete set null,
  admin_note text check (char_length(admin_note) <= 500),
  created_at timestamptz not null default now()
);
create index lead_removal_requests_status_idx on public.lead_removal_requests (status, due_at);

create trigger lead_listings_set_updated_at before update on public.lead_listings
  for each row execute function private.set_updated_at();
create trigger lead_access_log_append_only before update on public.lead_access_log
  for each row execute function private.reject_modification();

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function private.lead_listed(l public.lead_listings)
returns boolean
language sql
stable
set search_path = ''
as $$
  select l.review = 'approved' and l.removed_at is null and not l.on_hold and l.expires_on >= current_date;
$$;

-- "https://www.Example.com/about" -> "example.com"
create or replace function private.web_host(p_url text)
returns text
language sql
immutable
set search_path = ''
as $$
  select nullif(regexp_replace(lower(split_part(split_part(regexp_replace(coalesce(btrim(p_url), ''), '^[a-zA-Z]+://', ''), '/', 1), ':', 1)),
                               '^www\.', ''), '');
$$;

-- ---------------------------------------------------------------------------
-- Premium members: search (no contact details) and view (contact, limited, logged)
-- ---------------------------------------------------------------------------
create or replace function public.lead_search(
  p_query text default null, p_industry text default null, p_country text default null, p_city text default null,
  p_limit integer default 24, p_offset integer default 0
)
returns table (id uuid, business_name text, industry text, city text, country text, summary text,
               has_email boolean, has_phone boolean, has_website boolean, checked_on date, expires_on date,
               is_sample boolean, viewed_this_month boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
begin
  if not private.is_premium(v_user) then
    raise exception 'premium_required' using errcode = '42501';
  end if;
  return query
  select l.id, l.business_name, l.industry, l.city, l.country, l.summary,
         l.contact_email is not null, l.contact_phone is not null, l.website is not null,
         l.checked_on, l.expires_on, l.is_sample,
         exists (select 1 from public.lead_access_log a where a.lead_id = l.id and a.user_id = v_user
                  and a.viewed_at >= date_trunc('month', now()))
    from public.lead_listings l
   where private.lead_listed(l)
     and (p_query is null or btrim(p_query) = ''
          or l.business_name ilike '%' || replace(replace(btrim(p_query), '%', ''), '_', '') || '%'
          or l.summary ilike '%' || replace(replace(btrim(p_query), '%', ''), '_', '') || '%')
     and (p_industry is null or btrim(p_industry) = '' or lower(l.industry) = lower(btrim(p_industry)))
     and (p_country is null or btrim(p_country) = '' or lower(l.country) = lower(btrim(p_country)))
     and (p_city is null or btrim(p_city) = '' or lower(l.city) = lower(btrim(p_city)))
   order by l.is_sample, l.business_name
   limit least(greatest(coalesce(p_limit, 24), 1), 48) offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

create or replace function public.lead_filters()
returns table (industries text[], countries text[])
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_premium((select auth.uid())) then
    raise exception 'premium_required' using errcode = '42501';
  end if;
  return query
  select coalesce(array_agg(distinct l.industry order by l.industry), '{}'), coalesce(array_agg(distinct l.country order by l.country), '{}')
    from public.lead_listings l where private.lead_listed(l);
end;
$$;

create or replace function public.lead_quota()
returns table (used integer, monthly_limit integer)
language sql
stable
security definer
set search_path = ''
as $$
  select (select count(distinct lead_id)::int from public.lead_access_log
           where user_id = (select auth.uid()) and counted and viewed_at >= date_trunc('month', now())),
         private.setting_int('leads.monthly_views');
$$;

-- Opens one lead: Premium, listed, within the monthly limit. Every view is logged.
create or replace function public.view_lead(p_lead uuid)
returns table (id uuid, business_name text, industry text, city text, country text, summary text, website text,
               contact_name text, contact_email text, contact_phone text, source text, lawful_basis public.lead_basis,
               checked_on date, expires_on date, is_sample boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  l public.lead_listings;
  v_seen boolean;
  v_used integer;
begin
  if not private.is_premium(v_user) then
    raise exception 'premium_required' using errcode = '42501';
  end if;
  select * into l from public.lead_listings where lead_listings.id = p_lead;
  if l.id is null or not private.lead_listed(l) then
    raise exception 'lead_not_found' using errcode = 'P0002';
  end if;
  -- One member at a time, so parallel views cannot pass the limit.
  perform pg_advisory_xact_lock(hashtext('lead_views:' || v_user::text));
  v_seen := exists (select 1 from public.lead_access_log a where a.lead_id = p_lead and a.user_id = v_user and a.counted
                     and a.viewed_at >= date_trunc('month', now()));
  if not v_seen then
    select count(distinct a.lead_id) into v_used from public.lead_access_log a
     where a.user_id = v_user and a.counted and a.viewed_at >= date_trunc('month', now());
    if v_used >= private.setting_int('leads.monthly_views') then
      raise exception 'view_limit' using errcode = 'P0001';
    end if;
  end if;
  insert into public.lead_access_log (lead_id, user_id, counted) values (p_lead, v_user, not v_seen);
  return query select l.id, l.business_name, l.industry, l.city, l.country, l.summary, l.website, l.contact_name,
                      l.contact_email, l.contact_phone, l.source, l.lawful_basis, l.checked_on, l.expires_on, l.is_sample;
end;
$$;

-- ---------------------------------------------------------------------------
-- Public removal requests (no login). A match is hidden at once.
-- ---------------------------------------------------------------------------
create or replace function public.request_lead_removal(
  p_name text, p_email text, p_business text, p_website text, p_details text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_matches uuid[];
  v_host text := private.web_host(p_website);
  a record;
begin
  select coalesce(array_agg(l.id), '{}') into v_matches from public.lead_listings l
   where l.removed_at is null
     and (lower(l.contact_email) = lower(btrim(p_email))
          or (v_host is not null and private.web_host(l.website) = v_host));
  update public.lead_listings set on_hold = true where id = any (v_matches);
  insert into public.lead_removal_requests (requester_name, requester_email, business_name, website, details,
                                            matched_lead_ids, due_at)
  values (btrim(p_name), lower(btrim(p_email)), left(coalesce(btrim(p_business), ''), 120),
          left(coalesce(btrim(p_website), ''), 200), left(coalesce(btrim(p_details), ''), 2000), v_matches,
          now() + make_interval(days => private.setting_int('leads.removal_days')));
  for a in select user_id from public.user_roles where role = 'admin' loop
    perform private.notify(a.user_id, 'lead_removal', 'New removal request',
                           left(coalesce(nullif(btrim(p_business), ''), btrim(p_email)), 200), '/admin/leads');
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Admins: add, edit, review, process removals
-- ---------------------------------------------------------------------------
-- p: business_name, industry, city, country, summary, website, contact_name,
--    contact_email, contact_phone, source, lawful_basis, basis_details, checked_on, expires_on
create or replace function public.save_lead(p_admin uuid, p_lead uuid, p jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not private.is_admin(p_admin) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_lead is null then
    insert into public.lead_listings (business_name, industry, city, country, summary, website, contact_name,
                                      contact_email, contact_phone, source, lawful_basis, basis_details, checked_on,
                                      expires_on, created_by)
    values (btrim(p ->> 'business_name'), btrim(p ->> 'industry'), coalesce(btrim(p ->> 'city'), ''),
            btrim(p ->> 'country'), coalesce(p ->> 'summary', ''), nullif(btrim(p ->> 'website'), ''),
            coalesce(btrim(p ->> 'contact_name'), ''), nullif(lower(btrim(p ->> 'contact_email')), ''),
            nullif(btrim(p ->> 'contact_phone'), ''), btrim(p ->> 'source'), (p ->> 'lawful_basis')::public.lead_basis,
            btrim(p ->> 'basis_details'), (p ->> 'checked_on')::date, (p ->> 'expires_on')::date, p_admin)
    returning id into v_id;
  else
    -- Any edit sends the listing back to review.
    update public.lead_listings set
      business_name = btrim(p ->> 'business_name'), industry = btrim(p ->> 'industry'),
      city = coalesce(btrim(p ->> 'city'), ''), country = btrim(p ->> 'country'), summary = coalesce(p ->> 'summary', ''),
      website = nullif(btrim(p ->> 'website'), ''), contact_name = coalesce(btrim(p ->> 'contact_name'), ''),
      contact_email = nullif(lower(btrim(p ->> 'contact_email')), ''), contact_phone = nullif(btrim(p ->> 'contact_phone'), ''),
      source = btrim(p ->> 'source'), lawful_basis = (p ->> 'lawful_basis')::public.lead_basis,
      basis_details = btrim(p ->> 'basis_details'), checked_on = (p ->> 'checked_on')::date,
      expires_on = (p ->> 'expires_on')::date, review = 'pending', reviewed_by = null
    where id = p_lead and removed_at is null
    returning id into v_id;
    if v_id is null then
      raise exception 'lead_not_found' using errcode = 'P0002';
    end if;
  end if;
  insert into public.audit_log (actor_id, action, target_type, target_id, details)
  values (p_admin, case when p_lead is null then 'lead.create' else 'lead.update' end, 'lead', v_id::text, '{}'::jsonb);
  return v_id;
end;
$$;

create or replace function public.review_lead(p_admin uuid, p_lead uuid, p_approve boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_admin(p_admin) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  update public.lead_listings
     set review = case when p_approve then 'approved' else 'rejected' end::public.lead_review, reviewed_by = p_admin
   where id = p_lead and removed_at is null;
  if not found then
    raise exception 'lead_not_found' using errcode = 'P0002';
  end if;
  insert into public.audit_log (actor_id, action, target_type, target_id, details)
  values (p_admin, case when p_approve then 'lead.approve' else 'lead.reject' end, 'lead', p_lead::text, '{}'::jsonb);
end;
$$;

-- Remove: matched leads are removed for good. Reject: they come back (unless another request holds them).
create or replace function public.process_removal(p_admin uuid, p_request uuid, p_remove boolean, p_note text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.lead_removal_requests;
begin
  if not private.is_admin(p_admin) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  select * into r from public.lead_removal_requests where id = p_request for update;
  if r.id is null or r.status <> 'pending' then
    raise exception 'request_not_found' using errcode = 'P0002';
  end if;
  update public.lead_removal_requests
     set status = case when p_remove then 'removed' else 'rejected' end::public.removal_status,
         processed_at = now(), processed_by = p_admin, admin_note = left(coalesce(btrim(p_note), ''), 500)
   where id = r.id;
  if p_remove then
    update public.lead_listings set removed_at = now(), on_hold = false where id = any (r.matched_lead_ids);
  else
    update public.lead_listings l set on_hold = false
     where l.id = any (r.matched_lead_ids)
       and not exists (select 1 from public.lead_removal_requests o
                        where o.status = 'pending' and o.id <> r.id and l.id = any (o.matched_lead_ids));
  end if;
  insert into public.audit_log (actor_id, action, target_type, target_id, details)
  values (p_admin, case when p_remove then 'lead.removal_done' else 'lead.removal_rejected' end, 'lead_removal',
          r.id::text, jsonb_build_object('leads', to_jsonb(r.matched_lead_ids)));
end;
$$;

-- Admins can also attach a request to a lead the automatic match missed.
create or replace function public.attach_removal(p_admin uuid, p_request uuid, p_lead uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_admin(p_admin) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  update public.lead_removal_requests set matched_lead_ids = array_append(matched_lead_ids, p_lead)
   where id = p_request and status = 'pending' and not (p_lead = any (matched_lead_ids));
  update public.lead_listings set on_hold = true where id = p_lead and removed_at is null;
end;
$$;

-- ---------------------------------------------------------------------------
-- RLS and grants: nothing is readable or writable from the browser directly.
-- ---------------------------------------------------------------------------
alter table public.lead_listings enable row level security;
alter table public.lead_access_log enable row level security;
alter table public.lead_removal_requests enable row level security;

revoke all on public.lead_listings, public.lead_access_log, public.lead_removal_requests from anon, authenticated;
grant all on public.lead_listings, public.lead_access_log, public.lead_removal_requests to service_role;

revoke execute on function
  public.lead_search(text, text, text, text, integer, integer), public.lead_filters(), public.lead_quota(),
  public.view_lead(uuid), public.request_lead_removal(text, text, text, text, text),
  public.save_lead(uuid, uuid, jsonb), public.review_lead(uuid, uuid, boolean),
  public.process_removal(uuid, uuid, boolean, text), public.attach_removal(uuid, uuid, uuid)
  from public, anon, authenticated;
grant execute on function
  public.lead_search(text, text, text, text, integer, integer), public.lead_filters(), public.lead_quota(),
  public.view_lead(uuid), public.request_lead_removal(text, text, text, text, text),
  public.save_lead(uuid, uuid, jsonb), public.review_lead(uuid, uuid, boolean),
  public.process_removal(uuid, uuid, boolean, text), public.attach_removal(uuid, uuid, uuid)
  to service_role;
-- Premium checks happen inside, with the caller's own session.
grant execute on function public.lead_search(text, text, text, text, integer, integer), public.lead_filters(),
  public.lead_quota(), public.view_lead(uuid) to authenticated;
revoke execute on function private.lead_listed(public.lead_listings), private.web_host(text) from public, anon, authenticated;
