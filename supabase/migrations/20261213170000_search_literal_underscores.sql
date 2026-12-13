-- Name search kept dropping underscores: the old code removed "%" and "_"
-- from what was typed (so they could not act as wildcards), which meant a
-- username like "nasir_builder" was searched as "nasirbuilder" and never found.
-- Now both characters are escaped instead, so they match literally, and the
-- Hire portal search also matches usernames (the community search already did).
-- Same signatures, so existing grants stay as they are. Every other rule is
-- unchanged.

-- '%' || text || '%' with LIKE wildcards in the text escaped (backslash is
-- the default LIKE escape character).
create or replace function private.contains_pattern(p_text text)
returns text
language sql
immutable
set search_path = ''
as $$
  select '%' || replace(replace(replace(btrim(p_text), '\', '\\'), '%', '\%'), '_', '\_') || '%';
$$;

create or replace function public.search_talent(
  p_query text default null,
  p_skill text default null,
  p_min_level integer default null,
  p_job_status public.job_status default null,
  p_country text default null,
  p_verified_only boolean default false,
  p_min_rating numeric default null,
  p_limit integer default 20,
  p_offset integer default 0,
  p_skills text[] default null
)
returns table (username text, display_name text, headline text, city text, country text,
               job_status public.job_status, rating numeric, review_count bigint,
               verified_count bigint, top_skills jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_viewer uuid := (select auth.uid());
  v_skills text[] := case when cardinality(p_skills) > 0 then p_skills[1:8] end;
begin
  if not (private.is_active_client(v_viewer) or private.is_admin(v_viewer)) then
    raise exception 'clients_only' using errcode = '42501';
  end if;
  return query
  with base as (
    select pr.id, pr.username, coalesce(pr.display_name, pr.username) as display_name, po.headline,
           po.city, po.country, po.job_status,
           (select round(avg(r.rating)::numeric, 1) from public.talent_reviews r where r.learner_id = pr.id and not r.hidden) as rating,
           (select count(*) from public.talent_reviews r where r.learner_id = pr.id and not r.hidden) as review_count,
           (select count(*) from public.project_completions c where c.user_id = pr.id)
             + (select count(*) from public.event_medals m where m.user_id = pr.id) as verified_count,
           (select count(*) from public.user_skill_stats st join public.skills s on s.id = st.skill_id
             where v_skills is not null and st.user_id = pr.id and s.slug = any (v_skills) and st.xp > 0
               and st.level >= coalesce(p_min_level, 1)) as matched
      from public.portfolios po
      join public.profiles pr on pr.id = po.user_id
     where private.portfolio_listed(po.user_id)
       and not private.is_blocked_between(po.user_id, v_viewer)
       and po.user_id <> v_viewer
  )
  select b.username, b.display_name, b.headline, b.city, b.country, b.job_status, b.rating, b.review_count,
         b.verified_count,
         coalesce((select jsonb_agg(jsonb_build_object('name', s.name, 'slug', s.slug, 'level', st.level)
                                    order by st.level desc, s.position)
                     from public.user_skill_stats st join public.skills s on s.id = st.skill_id
                    where st.user_id = b.id and st.xp > 0), '[]'::jsonb)
    from base b
   where (p_query is null or btrim(p_query) = ''
          or b.display_name ilike private.contains_pattern(p_query)
          or b.username ilike private.contains_pattern(p_query)
          or b.headline ilike private.contains_pattern(p_query))
     and (p_skill is null or exists (
           select 1 from public.user_skill_stats st join public.skills s on s.id = st.skill_id
            where st.user_id = b.id and s.slug = p_skill and st.xp > 0
              and st.level >= coalesce(p_min_level, 1)))
     and (v_skills is null or b.matched > 0)
     and (p_job_status is null or b.job_status = p_job_status)
     and (p_country is null or btrim(p_country) = '' or lower(b.country) = lower(btrim(p_country)))
     and (not coalesce(p_verified_only, false) or b.verified_count > 0)
     and (p_min_rating is null or coalesce(b.rating, 0) >= p_min_rating)
   order by b.matched desc, b.verified_count desc, b.rating desc nulls last, b.username
   limit least(greatest(coalesce(p_limit, 20), 1), 50) offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

create or replace function public.community_search(
  p_query text default null,
  p_skill text default null,
  p_min_skill_level integer default null,
  p_min_level integer default null,
  p_verified_only boolean default false,
  p_min_rating numeric default null,
  p_open_only boolean default false,
  p_limit integer default 24,
  p_offset integer default 0
)
returns table (user_id uuid, username text, display_name text, headline text, has_avatar boolean,
               level integer, total_xp integer, open_to_collaborate boolean, rating numeric,
               review_count bigint, verified_count bigint, top_skills jsonb, connection text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_viewer uuid := (select auth.uid());
begin
  if not private.is_adult_member(v_viewer) then
    raise exception 'adults_only' using errcode = '42501';
  end if;
  return query
  with base as (
    select pr.id, pr.username, coalesce(pr.display_name, pr.username) as display_name, c.headline,
           pr.avatar_path is not null as has_avatar,
           coalesce(s.level, 1) as level, coalesce(s.total_xp, 0) as total_xp, c.open_to_collaborate,
           (select round(avg(r.rating)::numeric, 1) from public.talent_reviews r where r.learner_id = pr.id and not r.hidden) as rating,
           (select count(*) from public.talent_reviews r where r.learner_id = pr.id and not r.hidden) as review_count,
           (select count(*) from public.project_completions pc where pc.user_id = pr.id)
             + (select count(*) from public.event_medals m where m.user_id = pr.id) as verified_count
      from public.community_profiles c
      join public.profiles pr on pr.id = c.user_id
      left join public.user_stats s on s.user_id = pr.id
     where private.community_listed(c.user_id)
       and not private.is_blocked_between(c.user_id, v_viewer)
       and c.user_id <> v_viewer
  )
  select b.id, b.username, b.display_name, b.headline, b.has_avatar, b.level, b.total_xp, b.open_to_collaborate,
         b.rating, b.review_count, b.verified_count,
         coalesce((select jsonb_agg(jsonb_build_object('name', sk.name, 'slug', sk.slug, 'level', st.level)
                                    order by st.level desc, sk.position)
                     from public.user_skill_stats st join public.skills sk on sk.id = st.skill_id
                    where st.user_id = b.id and st.xp > 0), '[]'::jsonb),
         (select case when cn.status = 'accepted' then 'connected'
                      when cn.requester_id = v_viewer then 'sent' else 'received' end
            from private.connection_between(b.id, v_viewer) cn where cn.id is not null)
    from base b
   where (p_query is null or btrim(p_query) = ''
          or b.display_name ilike private.contains_pattern(p_query)
          or b.username ilike private.contains_pattern(p_query)
          or b.headline ilike private.contains_pattern(p_query))
     and (p_skill is null or exists (
           select 1 from public.user_skill_stats st join public.skills sk on sk.id = st.skill_id
            where st.user_id = b.id and sk.slug = p_skill and st.xp > 0
              and st.level >= coalesce(p_min_skill_level, 1)))
     and (p_min_level is null or b.level >= p_min_level)
     and (not coalesce(p_verified_only, false) or b.verified_count > 0)
     and (p_min_rating is null or coalesce(b.rating, 0) >= p_min_rating)
     and (not coalesce(p_open_only, false) or b.open_to_collaborate)
   order by b.verified_count desc, b.level desc, b.total_xp desc, b.username
   limit least(greatest(coalesce(p_limit, 24), 1), 48) offset greatest(coalesce(p_offset, 0), 0);
end;
$$;
