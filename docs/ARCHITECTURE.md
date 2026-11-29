# Skilio — Architecture

Status: draft v1 (2026-11-29). Requirements live in [SPEC.md](./SPEC.md). Phase details are in [ROADMAP.md](./ROADMAP.md).

## 1. System overview

```
Browser (Next.js pages, Monaco, Pyodide Web Worker)
   │  HTTPS (publishable Supabase key + user session cookie)
   ▼
Next.js on Vercel
   ├─ Server Components / Server Actions / Route Handlers (Zod-validated)
   ├─ src/server/**  ← "server-only" modules; the only place the Supabase secret key is used
   │     ├─ grading/      Grader interface → PistonGrader (prod) | LocalMockGrader (tests)
   │     ├─ payments/     PaymentProvider interface → MockPaymentProvider (until chosen)
   │     ├─ ai/           AiProvider interface → MockAiProvider (until chosen)
   │     └─ gamification/ award_xp, streaks, levels, medals (calls SECURITY DEFINER SQL)
   ▼
Supabase (Postgres + RLS, Auth, Storage, Realtime)

Grading server (separate VPS, not Vercel)
   Caddy/nginx reverse proxy (TLS + shared-secret header + IP allow-list)
   └─ Piston container (Isolate sandbox, outbound network disabled)
```

Why a separate grading server: Piston needs Docker in privileged mode with cgroup v2. Vercel cannot run that. Piston has no built-in authentication, so a reverse proxy in front of it checks a shared secret and only accepts calls from our backend.

## 2. Folder layout (planned)

```
src/
  app/                    Next.js routes (App Router)
    (public)/             landing, catalog, /u/[username], /verify/[code]
    (auth)/               sign-in, sign-up, callback, onboarding
    (app)/                dashboard, learn, problems, projects, teams, hackathons, settings
    admin/                admin content manager and moderation
    api/                  route handlers (webhooks, grading callbacks, export)
  components/             UI (shadcn/ui based)
  config/site.ts          product name and public config (single source)
  lib/                    shared pure code (zod schemas, level math, date helpers)
  server/                 server-only code (import "server-only")
  workers/pyodide.worker.ts
supabase/
  migrations/             SQL migrations (only way to change the schema)
  tests/                  pgTAP RLS and function tests
  seed.sql                clearly labelled sample content
tests/
  unit/  integration/  e2e/
```

## 3. Pages

| Route                                                                                                     | Who                                   | Phase |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------- | ----- |
| `/`                                                                                                       | everyone                              | 1     |
| `/sign-in`, `/sign-up`, `/auth/callback`, `/onboarding` (DOB, username, time zone, learner/client choice) | visitor                               | 1     |
| `/learn`, `/learn/[path]`, `/learn/[path]/[course]/[module]/[lesson]`                                     | catalog public, progress for learners | 1     |
| `/quiz/[id]`                                                                                              | learner                               | 1     |
| `/problems`, `/problems/[slug]` (editor, Run, Submit, submissions)                                        | catalog public, solve learner         | 1     |
| `/dashboard`                                                                                              | learner                               | 1     |
| `/leaderboard`                                                                                            | everyone (opted-in users only)        | 1     |
| `/settings/profile`, `/settings/privacy`, `/settings/account` (export, delete)                            | learner                               | 1     |
| `/admin`, `/admin/content/**`, `/admin/settings/game`, `/admin/users`                                     | admin                                 | 1     |
| `/projects`, `/projects/[slug]`, `/review/**`                                                             | learner / mentor                      | 2     |
| `/teams`, `/teams/[id]` (members, board, chat, repos, contributions)                                      | team members                          | 2     |
| `/hackathons`, `/hackathons/[slug]`, `/judge/**`                                                          | everyone / judge                      | 3     |
| `/u/[username]` public portfolio                                                                          | everyone (if opted in, 18+)           | 4     |
| `/talent` (client search), `/hire-requests`                                                               | client / learner                      | 4     |
| `/premium`, `/tutor`, `/certificates`, `/verify/[code]`                                                   | premium / everyone                    | 5     |
| `/leads`, `/leads/removal-request` (public form)                                                          | premium / everyone                    | 6     |

## 4. Database schema

Conventions: `uuid` primary keys (`gen_random_uuid()`), `created_at timestamptz default now()`, snake_case, enums as Postgres enums, RLS enabled on **every** table. "Private" tables have no policies for `anon`/`authenticated`, so only the server (secret key) or SECURITY DEFINER functions can touch them.

### 4.1 Identity and access (Phase 1) — built

Migration `20261129152039_identity.sql`. Tested by `supabase/tests/database/01_identity.test.sql` and `tests/integration/rls-api.test.ts`.

| Table              | Columns                                                                                                                                                             | Browser can read | Browser can change                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ------------------------------------------ |
| `profiles`         | `id` (= auth.users.id), `username` unique, `display_name`, `bio`, `avatar_path`, `account_type` (learner/client), `timezone`, `timezone_changed_at`, `onboarded_at` | own row          | own `display_name`, `bio`, `avatar_path`   |
| `profile_private`  | `user_id`, `date_of_birth`, `dob_change_count`                                                                                                                      | own row          | nothing                                    |
| `privacy_settings` | `user_id`, `leaderboard_visible` (default false)                                                                                                                    | own row          | own `leaderboard_visible`                  |
| `user_roles`       | `user_id`, `role` (mentor/judge/admin), `granted_by`, `granted_at`                                                                                                  | own rows         | nothing                                    |
| `audit_log`        | `actor_id`, `action`, `target_type`, `target_id`, `details jsonb`                                                                                                   | nothing          | nothing (append-only, even for the server) |
| `rate_limits`      | `key`, `window_start`, `count`                                                                                                                                      | nothing          | nothing                                    |

Server-only functions (EXECUTE granted to `service_role` only; each re-checks its rules in one transaction):
`complete_onboarding` (13+, client needs 18+, valid time zone, username format), `change_timezone` (cooldown, default 30 days), `admin_set_role` (actor must be admin; cannot remove own admin; audited), `bootstrap_first_admin` (only while no admin exists), `consume_rate_limit`.
`has_role(role)` is callable by signed-in users and answers only for themselves.
A trigger on `auth.users` creates the empty profile and private-by-default privacy row at sign-up. Deleting a user cascades.

### 4.2 Content, quizzes and progress (Phase 1) — built

Migration `20261129155359_content.sql`. Tested by `supabase/tests/database/02_content.test.sql`, `tests/integration/rls-api.test.ts`, `tests/e2e/auth.spec.ts`.

- `learning_paths` > `courses` > `modules` > `lessons` (status draft/published on paths, courses, lessons; `is_sample` flag).
- `quizzes` (one per lesson, `pass_percent`), `quiz_questions` (options JSON without correctness), `quiz_answer_keys` (**no browser privileges at all**).
- `quiz_attempts` (append-only history), `lesson_completions` (unique per user and lesson).
- Read policies: published content whose parents are published (`private.lesson_is_public`, `private.course_is_public`); own attempts and completions.
- Server-only functions: `submit_quiz_attempt` (grades in the database; returns answers only when passed), `complete_lesson` (requires a passed quiz if one exists).
- Admin reads and writes use the secret key in `src/server/admin-content.ts` and `src/server/actions/content-admin.ts`, each guarded by `requireAdmin()` and audit-logged.

### 4.2b Content (original plan, kept for reference)

| Table                                                                                                       | Notes                                                                                     |
| ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `skills` (`slug`, `name`)                                                                                   | Python, NumPy, Pandas, …                                                                  |
| `learning_paths`, `courses`, `path_courses` (order), `modules`, `lessons`                                   | `status` (draft/published), `position`, `is_sample` flag. Published rows readable by all. |
| `quizzes`, `quiz_questions` (prompt, options, type)                                                         | Public read when published.                                                               |
| `quiz_answer_keys`                                                                                          | **Private.** Correct answers.                                                             |
| `problems` (slug, title, statement_md, difficulty, starter_code, language, time/memory limits, `is_ranked`) | Public read when published.                                                               |
| `problem_sample_tests`                                                                                      | Public read (shown in the editor and used by Run).                                        |
| `problem_hidden_tests` (input, expected_output, weight)                                                     | **Private.**                                                                              |
| `problem_reference_solutions`                                                                               | **Private.** Used by admins to validate tests.                                            |
| `activity_skills` (`activity_type`, `activity_id`, `skill_id`, `is_primary`)                                | Partial unique index: one primary per activity.                                           |

### 4.3 Progress and grading (Phase 1)

| Table                                                                                                                                  | Notes                                                                                           |
| -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `lesson_completions` (user, lesson) unique                                                                                             | Insert via server action.                                                                       |
| `quiz_attempts` (user, quiz, answers jsonb, score, passed)                                                                             | Owner read. Server writes score.                                                                |
| `submissions` (user, problem, code, status: queued/running/accepted/wrong/error/timeout, passed_count, total_count, grader_meta jsonb) | Owner read. Server writes status. Hidden test details are never stored here in a readable form. |
| `problem_solves` (user, problem, first_accepted_submission) unique                                                                     | Server writes.                                                                                  |

### 4.4 Gamification (Phase 1)

| Table                                                                                                                             | Notes                                                                                             |
| --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `game_settings` (`key` unique, `value jsonb`, `updated_by`, `updated_at`)                                                         | Public read (values are not secret). Admin writes through server. Changes logged.                 |
| `xp_ledger` (`user_id`, `amount`, `source_type`, `source_id`, `skill_id`, `idempotency_key` UNIQUE, `created_at`)                 | **Append-only:** no UPDATE/DELETE grants; a trigger raises an error on update/delete. Owner read. |
| `user_stats` (`user_id`, `total_xp`, `points`, `level`, `current_streak`, `longest_streak`, `freezes`, `last_counted_local_date`) | Cache, rebuildable from the ledger + `streak_days`.                                               |
| `user_skill_stats` (`user_id`, `skill_id`, `xp`, `level`)                                                                         | Cache, rebuildable.                                                                               |
| `streak_days` (`user_id`, `local_date`, `kind`: active/frozen) unique(user, local_date)                                           | Server writes.                                                                                    |
| `user_medals` (`user_id`, `medal`: bronze/silver/gold, `awarded_at`) unique                                                       | Server writes.                                                                                    |

Key SQL functions (SECURITY DEFINER, `EXECUTE` granted to `service_role` only):

- `award_xp(user_id, amount, source_type, source_id, skill_id, idempotency_key)` — inserts with `ON CONFLICT (idempotency_key) DO NOTHING`, then updates caches and checks medals in the same transaction.
- `record_streak_activity(user_id, occurred_at)` — computes local date from the saved time zone, applies freezes, awards the 7th-day bonus.
- `rebuild_user_stats(user_id)` — recalculates all caches from the ledger. A test checks rebuild = incremental result.

Idempotency key formats: `lesson:{lessonId}:{userId}`, `quiz:{quizId}:{userId}`, `problem:{problemId}:{userId}`, `project:{projectId}:{userId}`, `streak7:{userId}:{streakStartDate}:{n}`.

### 4.5 Later phases (outline, detailed in each phase plan)

- **Phase 2:** `projects`, `project_steps`, `rubrics`, `rubric_criteria`, `project_submissions`, `reviews`, `review_scores`, `teams`, `team_members` (role), `team_invites`, `team_tasks`, `team_messages`, `team_repos`, `contributions` (status: pending/accepted/rejected, accepted_by), `team_xp_ledger` (append-only, same idempotency pattern), `team_stats`.
- **Phase 3:** `hackathons`, `hackathon_rubrics`, `hackathon_registrations`, `hackathon_entries`, `hackathon_judges`, `judge_conflicts`, `judge_scores`, `hackathon_results`, `event_medals`.
- **Phase 4:** `portfolio_items` (verified flag set by server), `hire_requests` (status), `contact_reveals`, `reports`, `blocks`.
- **Phase 5:** `subscriptions` (server writes), `payment_events` (`provider`, `event_id` UNIQUE), `ai_usage` (per call tokens and cost), `ai_budget_months`, `certificates` (`code` unique, `revoked_at`, `revoked_reason`).
- **Phase 6:** `lead_listings` (`source`, `permission_basis`, `checked_at`, `expires_at`, `review_status`), `lead_view_quotas`, `lead_access_log` (append-only), `removal_requests`.
- **Cross-cutting:** `data_export_requests`, `account_deletion_requests`.

## 5. Access rules

| Data                                           | Read                                                | Write                                                         |
| ---------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------- |
| Own profile                                    | owner                                               | owner (safe fields only; `account_type` and roles via server) |
| Others' profiles                               | only public fields, only if opted in, via views     | —                                                             |
| DOB                                            | owner                                               | server                                                        |
| Published content                              | everyone                                            | admin via server                                              |
| Drafts                                         | admin                                               | admin via server                                              |
| Hidden tests, answer keys, reference solutions | **nobody through the API** (server secret key only) | admin via server                                              |
| Submissions, attempts, completions             | owner (+ mentor for reviews in Phase 2)             | create via server; status/score server only                   |
| XP ledger, stats, medals, streaks              | owner; leaderboard view shows opted-in aggregates   | server only                                                   |
| Roles                                          | owner can see own                                   | server only (admin action, audited)                           |
| game_settings                                  | everyone                                            | admin via server, audited                                     |
| Team data (Phase 2)                            | team members                                        | members per team role; XP server only                         |
| Contact details (Phase 4)                      | only the client of an accepted request              | —                                                             |
| Subscriptions, certificates                    | owner; certificates public via verify code          | server only                                                   |

How it is enforced:

1. RLS policies on every table (deny by default).
2. Columns that users must not change are protected by not granting UPDATE on them and/or triggers.
3. Trusted writes happen in `src/server/**` with the Supabase secret key, or inside SECURITY DEFINER functions that check `auth.uid()` and roles.
4. Tests: pgTAP tests in `supabase/tests` act as user A, user B, anon and admin and assert every forbidden read/write fails. A CI check fails if any table has RLS disabled.

## 6. API (server actions and route handlers)

All inputs are validated with Zod. All mutations check the session on the server. "RL" means rate-limited.

| Action / endpoint                                                                        | Purpose                                                                                                                                                                                                              | Phase |
| ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| `completeOnboarding`                                                                     | username, DOB (13+ check), time zone, learner/client (client requires 18+)                                                                                                                                           | 1     |
| `updateProfile`, `updatePrivacy`, `changeTimezone` (30-day limit)                        | settings                                                                                                                                                                                                             | 1     |
| `completeLesson(lessonId)`                                                               | marks complete, awards XP                                                                                                                                                                                            | 1     |
| `submitQuiz(quizId, answers)` RL                                                         | server grades against private keys                                                                                                                                                                                   | 1     |
| `submitSolution(problemId, code)` RL (e.g. 10/min, 200/day)                              | server grading flow below                                                                                                                                                                                            | 1     |
| `GET /api/submissions/[id]`                                                              | status polling (owner only)                                                                                                                                                                                          | 1     |
| `POST /api/account/export` RL, `POST /api/account/delete`                                | data export (JSON) and deletion                                                                                                                                                                                      | 1     |
| Admin: `upsertContent`, `publish`, `upsertHiddenTests`, `updateGameSetting`, `grantRole` | admin only, audited                                                                                                                                                                                                  | 1     |
| Phase 2–6 actions                                                                        | reviews, teams, invites, tasks, contributions, hackathon registration/scoring/results, hire requests, block/report, `POST /api/webhooks/payments`, `tutorHint`, certificate verify/revoke, leads search/view/removal | 2–6   |

## 7. Grading flow

### 7.1 Run (browser, awards nothing)

1. Monaco sends code to `pyodide.worker.ts`.
2. The worker runs code against **sample tests only**, with a timeout (worker is terminated and restarted if it hangs).
3. Results are shown. Nothing is sent to the server, no XP.

### 7.2 Submit (server)

```
Browser ──submitSolution(problemId, code)──▶ Next.js server action
  1. Auth check, Zod (code ≤ 64 KB), rate limit, problem published?
  2. Insert submissions row (status=queued)
  3. Load hidden test INPUTS + expected outputs with the secret key (server memory only)
  4. Build a harness: user code + test inputs + random per-run nonce.
     Expected outputs are NOT sent to the sandbox.
  5. POST to grading proxy → Piston  (run_timeout, run_memory_limit, compile limits;
     outbound network disabled; no env secrets; stdout limit)
  6. Parse stdout strictly: only lines framed with the nonce, JSON per test,
     anything else ignored; malformed → "error"
  7. Compare each test's actual output with the expected output ON OUR SERVER
  8. Update submission (accepted / wrong / timeout / error, passed_count)
  9. If accepted and first solve → problem_solves + award_xp (idempotent) + record_streak_activity
Browser polls /api/submissions/[id] (or gets result directly if fast)
```

Why the user cannot fake a pass:

- The pass/fail decision is made by our server, never by code in the sandbox. The sandbox only returns the values the user's code produced.
- Expected outputs never leave our server, so printing "PASSED" or reading files in the sandbox reveals nothing useful.
- Hidden test inputs do enter the sandbox (they must, to run the code). User code could print them, but output shown to the user is limited to a pass/fail count and the first failing **sample** test, so inputs are not leaked back.
- The nonce changes every run, so user code cannot forge result lines it hasn't seen. Even a forged line must still match the expected output, which is the same as solving the problem.
- Limits: wall/CPU time per test, memory, output size, process count; network off; container has no app secrets.

### 7.3 Python packages

Pyodide ships NumPy and Pandas. Piston's Python runtime does not include them by default, so for the NumPy/Pandas paths we build a custom Piston Python package with pinned NumPy/Pandas versions that match Pyodide's as closely as possible. Until then, NumPy/Pandas problems are graded only by `LocalMockGrader` in development.

## 8. Interfaces kept replaceable

```ts
interface Grader {
  grade(req: GradeRequest): Promise<GradeResult>;
} // PistonGrader, LocalMockGrader
interface PaymentProvider {
  createCheckout();
  cancel();
  parseWebhook(rawBody, headers): VerifiedEvent;
} // Mock now
interface AiProvider {
  complete(req: TutorRequest): Promise<TutorResponse & { costUsd: number }>;
} // Mock now
```

## 9. Environment variables

See `.env.example` (created in Phase 0). Public: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`. Server only: `SUPABASE_SECRET_KEY`, `GRADER_URL`, `GRADER_SHARED_SECRET`, `AI_PROVIDER`, `AI_MODEL`, `AI_API_KEY`, `AI_MONTHLY_BUDGET_USD`, `PAYMENT_PROVIDER`, `PAYMENT_SECRET_KEY`, `PAYMENT_WEBHOOK_SECRET`.

## 10. Testing and CI

- **Vitest:** unit tests (level math, streak logic, parsers, Zod schemas) and integration tests against local Supabase.
- **pgTAP:** RLS and SQL function tests (`supabase test db`).
- **Playwright:** end-to-end flows (sign-up, lesson, quiz, Run, Submit, admin publish).
- **GitHub Actions:** lint → type check → unit → start local Supabase → db tests → integration → build → e2e. Secret scanning on every push.
