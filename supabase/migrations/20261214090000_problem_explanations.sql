-- Detailed explanations ("editorials") for coding problems.
--
-- An explanation walks through the idea, the steps, the cost and a full
-- worked answer, so it is only readable by a learner who has already passed
-- the problem (an accepted submission of their own). Pass/fail is still
-- decided on the server against hidden tests; the explanation never helps
-- anyone pass, because it only unlocks afterwards. Writes are server only.

create table public.problem_explanations (
  problem_id uuid primary key references public.problems (id) on delete cascade,
  explanation_md text not null check (char_length(btrim(explanation_md)) between 1 and 40000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger problem_explanations_set_updated_at
  before update on public.problem_explanations
  for each row execute function private.set_updated_at();

alter table public.problem_explanations enable row level security;

revoke all on public.problem_explanations from anon, authenticated;
grant all on public.problem_explanations to service_role;
grant select on public.problem_explanations to authenticated;

-- The submissions subquery runs with the caller's own rights, so it only
-- ever sees the caller's submissions ("submissions: owner can read").
create policy "problem_explanations: readable after solving"
  on public.problem_explanations for select to authenticated
  using (
    exists (
      select 1 from public.problems p
       where p.id = problem_id and p.status = 'published'
    )
    and exists (
      select 1 from public.submissions s
       where s.problem_id = problem_explanations.problem_id
         and s.user_id = (select auth.uid())
         and s.status = 'accepted'
    )
  );
