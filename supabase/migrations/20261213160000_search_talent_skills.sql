-- Hire portal "Matches for your hiring needs": search for people with ANY of
-- several skills in one query, so paging is exact. (Before, the page ran one
-- search per skill and merged them, which hid people after the first 20 and
-- only used 4 of up to 8 saved skills.)
--
-- search_talent gains p_skills (up to 8 skill slugs). With it, people are
-- listed if they have at least one of those skills at p_min_level or above,
-- and people who match more of them come first. Every other rule is
-- unchanged: clients and admins only, adults with a switched-on portfolio,
-- blocks respected, nobody lists themselves.

drop function public.search_talent(text, text, integer, public.job_status, text, boolean, numeric, integer, integer);

create function public.search_talent(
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
          or b.display_name ilike '%' || replace(replace(btrim(p_query), '%', ''), '_', '') || '%'
          or b.headline ilike '%' || replace(replace(btrim(p_query), '%', ''), '_', '') || '%')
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

revoke execute on function
  public.search_talent(text, text, integer, public.job_status, text, boolean, numeric, integer, integer, text[])
  from public, anon;
grant execute on function
  public.search_talent(text, text, integer, public.job_status, text, boolean, numeric, integer, integer, text[])
  to authenticated, service_role;
