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
   │     ├─ grading/      Grader interface → E2BGrader (prod) | DockerGrader (CI, self-hosting)
   │     ├─ payments/     PaymentProvider interface → MockPaymentProvider (until chosen)
   │     ├─ ai/           AiProvider interface → MockAiProvider (until chosen)
   │     └─ gamification/ award_xp, streaks, levels, medals (calls SECURITY DEFINER SQL)
   ▼
Supabase (Postgres + RLS, Auth, Storage, Realtime)

E2B (hosted sandboxes, paid per second)
   └─ one fresh Firecracker micro-VM per submission, internet off, no app secrets,
      destroyed after grading. Runs grader/runner.py → one limited child process per test.
```

Why E2B: Vercel cannot run untrusted code safely, and E2B gives each submission its own
throw-away micro-VM with networking switched off, from a normal API call. The same runner
also works in a locked-down Docker container (`grader/Dockerfile`), which CI uses.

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

| Table                                                                                                                                                                     | Notes                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lesson_completions` (user, lesson) unique                                                                                                                                | Insert via server action.                                                                                                                                                                                 |
| `quiz_attempts` (user, quiz, answers jsonb, score, passed)                                                                                                                | Owner read. Server writes score.                                                                                                                                                                          |
| `submissions` (user, problem, code, status: running/accepted/wrong_answer/runtime_error/time_limit/output_limit/internal_error, passed, total, results jsonb, runtime_ms) | **Built.** Owner read. Only `start_submission` / `finish_submission` (service_role) write. Finished rows are never edited. `results` holds sample tests in full and hidden tests as number + status only. |
| `problem_solves`                                                                                                                                                          | Not built: "solved" is derived from accepted submissions. Added with XP if needed.                                                                                                                        |

**Built (migration `problems`):** `problems` (public when published), `problem_sample_tests` (public with the problem), `problem_hidden_tests` and `problem_grading` (compare settings + reference solution; no grants at all, server only), `submissions`. Migration `problem_explanations` adds `problem_explanations` (written walkthrough per problem; RLS lets a learner read it only after their own accepted submission; only service_role writes). Content lives in `content/problems/NNN-slug/` and is turned into `supabase/seeds/problems.sql` by `npm run content:build`.

### 4.4 Gamification (Phase 1) — built

Built as planned below (migration `gamification`), with these changes: awards come from triggers on `quiz_attempts`, `lesson_completions` and `submissions` (so `award_xp` / `record_streak_day` are private and called only inside those transactions); `activity_skills` covers courses and problems (lessons and quizzes use their course's skill); `user_stats` also keeps `streak_started_on`; `leaderboard(period)` is a SECURITY DEFINER function callable by signed-in users only, returning opted-in learners; the ledger guard allows deletes only by the cascade from a deleted account.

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

### 4.5 Projects and teams (Phase 2) — built

Migration `projects_teams`. Tables: `projects`, `project_steps`, `rubric_criteria` (weight 1–10, scored 0–4), `project_submissions`, `reviews` + `review_scores` (append-only), `project_completions` (verified per learner), `team_project_completions`, `teams`, `team_members` (`left_at` keeps former members), `team_invites` (username or `token_hash`), `team_tasks`, `team_messages` (Realtime publication), `team_repos` (GitHub URL check), `contributions` (pending/accepted/rejected), `team_xp_ledger` (append-only; deletes only via team deletion), `team_stats` (total, tier).

Access: published projects public; team data readable by current members (RLS via `private.is_team_member`); members write tasks, repo links and their own contributions through RLS; everything else (`create_team`, invites, roles, removal, chat, `review_contribution`, `submit_project`, `review_submission`, `review_queue`) is a service_role function that re-checks the actor's team role or mentor role. `review_submission` locks the submission, refuses conflicts (`private.review_conflict`), validates every score, writes the review once and awards personal and team XP with idempotency keys `project:{project}:{user}` and `teamproject:{team}:{project}`.

### 4.6 Hackathons (Phase 3) — built

Migration `hackathons`. Tables: `hackathons` (status `draft`/`pending_review`/`published`/`results_published`/`cancelled`, the three dates, team size rules, `created_by`), `hackathon_criteria` (weight 1–10, scored 0–4), `hackathon_announcements`, `hackathon_judges`, `hackathon_registrations` (solo = `team_id` null; one per team and one solo per user), `hackathon_entries` (one per registration), `judge_scores`, `judge_feedback`, `hackathon_results` and `event_medals` (append-only). `contributions.hackathon_id` (exactly one of project or hackathon).

Access: published events, their rubric and announcements are public, plus results once published; organisers (creator or admin, `private.can_organize`) read their own events in any state; registrations and entries are readable by their participants, the organiser, and judges (entries only after the deadline); `judge_scores` / `judge_feedback` only by the judge who wrote them and the organiser; `event_medals` only by the owner. Every write is a service_role function that re-checks the caller and the database clock: `create_hackathon`, `update_hackathon`, `set_hackathon_criteria` (refused once scoring started), `set_hackathon_status` (publishing is admin-only and needs a rubric), `post_announcement`, `assign_judge` / `remove_judge`, `register_for_hackathon`, `withdraw_registration`, `submit_hackathon_entry`, `save_judge_scores` (assigned, no conflict, after the deadline, before results), `publish_hackathon_results` (row lock, once). Read helpers: `hackathon_standings` (server only), `judge_queue`, `organizer_entries`, `hackathon_public_results` (anon), `my_entry_feedback` (own entry, no judge ids). Team XP key: `hackathon:{hackathon}:{team}`.

### 4.7 Portfolios and hiring (Phase 4) — built

Migration `portfolios_hiring`. Tables: `portfolios` (is_public, headline, about, city/country, job_status, three `field_visibility` columns, hidden_by_admin), `portfolio_contacts` (owner-only), `portfolio_items`, `qualifications`, `portfolio_files` (storage path in the private `portfolio` bucket), `client_profiles`, `hiring_restrictions`, `blocks`, `hire_requests` (pending/accepted/declined/withdrawn/completed), `talent_reviews` (1–5, one per request, reply once, hidden flag), `notifications`, `reports`.

Access: every table is owner-only through RLS (the two sides for requests and reviews). Others see portfolios only through `public_portfolio(username)` (anon and authenticated; null unless `private.portfolio_visible_to`) and `search_talent()` (active clients and admins), which apply listing (`private.portfolio_listed`: on, adult learner, not hidden, not suspended), blocks and per-field visibility. Contact details only through `hire_request_contact(request)` for the calling client of an accepted request with no block. Files: no storage policies for users; `portfolio_file_access(file)` decides with the caller's session, the server signs a 60-second link. Owner edits use column grants (no `hidden_by_admin`, no `published_at`) and a trigger refuses `is_public` for minors. Everything that involves another person is a service_role function: `send_hire_request`, `respond_hire_request`, `withdraw_hire_request`, `complete_hire_request`, `leave_review`, `reply_to_review`, `block_user`, `unblock_user`, `file_report`, `moderate` (admins; audit-logged). Notifications are written only by `private.notify` inside those functions.

### 4.8 Community (profiles, pictures, connections, messages) — built

Migration `community`. Tables: `community_profiles` (is_listed, headline, open_to_collaborate, collaborate_note, hidden_by_admin), `connections` (requester, addressee, note, pending/accepted/declined, one live per pair), `direct_messages` (Realtime publication). Bucket `avatars` (private, 2 MB, PNG/JPG/WebP); `profiles.avatar_path` is written only by `set_avatar()` (the browser's UPDATE on that column was revoked).

Access: `private.community_visible_to(owner, viewer)` = owner, or a signed-in adult viewer of a listed adult learner (not hidden, not suspended) with no block. `community_search()` and `community_profile()` require a signed-in adult and apply it. `avatar_access(username)` returns the storage path only when `private.avatar_visible_to` allows (community or portfolio visibility, accepted connection, current teammate, hire request), and `/api/avatars/<username>` signs a 5-minute link. Connections and messages are readable only by the two people (RLS); every write is a service_role function (`send_connection_request`, `respond_connection`, `remove_connection`, `send_direct_message` with block and status checks, `moderate_community`).

### 4.9 Premium (Phase 5) — built, test mode

Migration `premium`. Tables: `checkout_sessions` (server-priced), `subscriptions` (status, `current_period_end`, `cancel_at_period_end`, `last_event_at`), `payment_events` (unique `(provider, event_id)`, append-only, no browser access), `ai_usage` (append-only), `certificates` (unique code, `revoked_at`). Premium = `private.is_premium(user)`: an active subscription whose period has not ended.

Flow: `startCheckoutAction` → provider checkout → provider event → `POST /api/webhooks/payments` (`handlePaymentWebhook`: HMAC `t=…,v1=…` over `"<t>.<body>"`, 5-minute window, Zod shape) → `apply_payment_event()` (advisory lock per event id; duplicate → no-op; stale (older than `last_event_at`) → no-op; expired is final). The built-in test provider signs its events with `PAYMENT_WEBHOOK_SECRET` and calls the same handler. Premium APIs: `/api/tutor` → `reserve_ai_message()` (Premium, daily/monthly caps, site budget, hints-first, no hackathons) before `AiProvider.reply()`; certificates via `issue_certificate()` (Premium, completion check). Public: `verify_certificate(code)` only.

### 4.10 Business leads (Phase 6) — built, no import

Migration `leads`. Tables: `lead_listings` (contact fields plus required `source`, `lawful_basis`, `basis_details`, `checked_on`, `expires_on`; `review`, `on_hold`, `removed_at`), `lead_access_log` (append-only), `lead_removal_requests` (`matched_lead_ids`, `due_at`, status). No browser grants on any of them. Listed = approved, not expired, not on hold, not removed (`private.lead_listed`). Premium members use `lead_search()` (no contact columns), `lead_filters()`, `lead_quota()` and `view_lead()` (limit by distinct leads per month, advisory lock per member, logs every view). The public form calls `request_lead_removal()` through the server (rate-limited per IP), which puts exact email or website-host matches on hold. Admin functions: `save_lead` (edits return to review), `review_lead`, `process_removal`, `attach_removal`, all audit-logged.

### 4.11 Later phases (outline, detailed in each phase plan)

- **Phase 2:** `projects`, `project_steps`, `rubrics`, `rubric_criteria`, `project_submissions`, `reviews`, `review_scores`, `teams`, `team_members` (role), `team_invites`, `team_tasks`, `team_messages`, `team_repos`, `contributions` (status: pending/accepted/rejected, accepted_by), `team_xp_ledger` (append-only, same idempotency pattern), `team_stats`.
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

### 7.1 Run (browser, awards nothing) — built

1. The editor (Monaco, with a plain text box until it loads or if it cannot) sends code to the Web Worker `public/workers/python-run.js`.
2. The worker loads Pyodide 314.0.8 (Python 3.14, NumPy 2.4, Pandas 3.0) from jsDelivr and runs the code against **sample tests only**, through the same `grader/harness.py` the server uses. Printed output is capped at 10,000 characters.
3. A 10-second timer (after Python has loaded) and the **Stop** button call `worker.terminate()`, which ends even an infinite loop; the next Run starts a fresh worker.
4. Results are compared in the browser with the same `valuesMatch()` as the server. Nothing is sent to the server, nothing is awarded.

### 7.2 Submit (server) — built

```
Browser ──submitSolutionAction(slug, code)──▶ Next.js server action (maxDuration 60 s)
  1. requireOnboardedUser, Zod (code ≤ 20,000 chars), rate limits (10/min, 200/day, fail closed)
  2. Load sample + hidden tests and compare settings with the secret key (server memory only)
  3. start_submission(): row with status=running; refuses a second one while one runs
  4. grade(): job = code + test INPUTS + opaque random ids + a random nonce.
     Expected outputs and the sample/hidden flag are NOT sent.
  5. Grader.run(job) → E2B micro-VM (internet off) or Docker (--network none, read-only,
     no capabilities, user 65534, memory/pids limits)
       runner.py: one child process per test with rlimits (address space, CPU, file
       size, open files, processes), a wall-clock timeout that kills the process group,
       a byte cap on what the child may send back, stdout/stderr thrown away.
  6. parse: only the block framed with this nonce, ≤ 2 MB, Zod schema, exactly one
     result per test id in order; anything else → internal_error (not counted)
  7. Compare return values with expected outputs ON OUR SERVER (valuesMatch: whole
     numbers exact, decimals with tolerance, NaN = NaN, DataFrame/Series aware)
  8. finish_submission(): status, passed/total, learner-safe results
  9. (Later, with gamification) first accept → award_xp (idempotent)
```

Why the user cannot fake a pass:

- The pass/fail decision is made by our server, never by code in the sandbox. The sandbox only returns the values the user's code produced.
- Expected outputs never leave our server, so printing "PASSED" or reading files in the sandbox reveals nothing useful.
- Hidden test inputs do enter the sandbox (they must, to run the code). User code could print them, but output is thrown away, the network is off, and for hidden tests the learner only sees "Hidden test 3: Wrong answer" (no input, output or error message).
- The nonce changes every run, so user code cannot forge result lines it hasn't seen. Even a forged line must still match the expected output, which is the same as solving the problem.
- Limits: wall/CPU time per test, memory, output size, process count; network off; container has no app secrets.

### 7.3 Python packages

Pyodide 314.0.8 ships NumPy 2.4.6 and Pandas 3.0.2. The Docker image pins the same versions. The E2B template is set by `E2B_TEMPLATE` (default `code-interpreter-v1`, which includes NumPy and Pandas; its exact versions are E2B's choice, so a custom template with pinned versions is the next step if differences show up).

Attack tests (`tests/grader/attacks.test.ts`, run in CI against the Docker sandbox): infinite loops, endless printing, huge return values, memory bombs, HTTP and raw-socket network access, searching files/env/processes for answers, forged result blocks, writing to the result pipe, exiting or killing the runner, and patching the harness. None can produce a pass.

## 8. Interfaces kept replaceable

```ts
interface Grader {
  run(job: RunnerJob): Promise<{ stdout: string }>; // untrusted output; grade() decides
} // E2BGrader, DockerGrader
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

See `.env.example` (created in Phase 0). Public: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`. Server only: `SUPABASE_SECRET_KEY`, `GRADER_BACKEND`, `E2B_API_KEY`, `E2B_TEMPLATE`, `GRADER_DOCKER_IMAGE`, `AI_PROVIDER`, `AI_MODEL`, `AI_API_KEY`, `AI_MONTHLY_BUDGET_USD`, `PAYMENT_PROVIDER`, `PAYMENT_SECRET_KEY`, `PAYMENT_WEBHOOK_SECRET`.

## 10. Testing and CI

- **Vitest:** unit tests (level math, streak logic, parsers, Zod schemas) and integration tests against local Supabase.
- **pgTAP:** RLS and SQL function tests (`supabase test db`).
- **Playwright:** end-to-end flows (sign-up, lesson, quiz, Run, Submit, admin publish).
- **GitHub Actions:** lint → type check → unit → start local Supabase → db tests → integration → build → e2e. Secret scanning on every push.
