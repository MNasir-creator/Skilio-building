# Skilio — Progress

## Current status

**Phase 0:** done in CI (all jobs green). Vercel preview still needs the product owner (SETUP.md Parts A–C).
**Phase 1, milestone 1 (accounts and access):** code complete, verified in CI against a local Supabase. Migrations applied to the hosted development project `skilio` on 2026-11-29 (all 6 tables have RLS; Supabase security advisor shows only expected notices). Vercel connection pending.

## Done

- 2026-11-29 — Wrote SPEC, ARCHITECTURE, ROADMAP, PROGRESS and CLAUDE.md.
- 2026-11-29 — Phase 0 foundation:
  - Next.js 16.4 (App Router, Cache Components), React 19, TypeScript strict, Tailwind CSS 4.
  - shadcn/ui setup by hand (Button, Card, Badge, Skeleton) because the shadcn registry website is blocked from the build container. Same file format, so `npx shadcn add` works later from a normal machine.
  - Base layout: sticky header with logo and theme switcher, skip link, footer. Home page (honest "in development" content, no invented numbers) and `/styleguide` (loading, empty and error states).
  - Light / dark / system theme with no flash on load (inline script), remembered per browser.
  - Supabase clients: browser, user-scoped server, and secret-key admin client (server only). `/api/health` reports whether Supabase is reachable without exposing keys.
  - First migration: `private` schema, append-only `audit_log`, `rate_limits` + `consume_rate_limit()` (server only), `private.tables_without_rls()` guard.
  - Tests: 19 unit tests (Vitest), 26 end-to-end tests on desktop + mobile including axe accessibility checks in light and dark mode (Playwright), 17 database tests (pgTAP).
  - Baseline security headers. `.env.example` with empty values. Guards that the product name and the secret key don't leak outside their files.
  - GitHub Actions CI: app job (format, lint, types, unit, build, e2e), database job (migrations, pgTAP, SQL lint), secret scan (gitleaks).

- 2026-11-29 — Landing page redesigned using the design-taste-frontend skill rules (skill pinned in `skills-lock.json`; its scripts and hook were not run).
- 2026-11-29 — Phase 1, milestone 1: accounts and access
  - Migration `identity`: `profiles`, `profile_private` (date of birth), `privacy_settings`, `user_roles`, sign-up trigger, RLS with column-level grants, server-only functions for onboarding, time zone changes, role changes and first-admin bootstrap.
  - Sign-up and sign-in with email + password and Google; password reset; sign-out; `/auth/callback` with safe redirects.
  - Onboarding: username, display name, date of birth (13+; under-13 accounts are deleted immediately and nothing is kept), time zone (browser default), learner or client (client 18+).
  - Signed-in area: dashboard, profile settings, privacy (leaderboard visibility, off by default), time zone (one change per 30 days).
  - Protected routes: optimistic redirect in `src/proxy.ts`, real checks in every page and action. Admin area answers 404 to non-admins.
  - Admin: search users, grant/remove mentor, judge and admin roles, audit log view.
  - Rate limits on sign-in, sign-up, password reset, settings and admin actions (fail closed).
  - Tests: 46 unit, 50 pgTAP identity tests (+17 foundation), 9 API-level RLS tests, 7 end-to-end auth flows, 58 smoke/accessibility tests.

- 2026-11-29 — Phase 1, milestones 2–3: content, quizzes and progress
  - Migration `content`: learning_paths > courses > modules > lessons (Markdown), quizzes, quiz_questions, private `quiz_answer_keys`, quiz_attempts (history, never edited), lesson_completions. RLS on every table.
  - Visibility: a lesson is shown only when it, its course and its path are all published.
  - Quizzes graded inside the database (`submit_quiz_attempt`, server-only). Before submitting, the browser never receives answers. After a failed attempt: only which questions were wrong. After a pass: correct answers and explanations.
  - `complete_lesson` (server-only) requires a passed quiz when the lesson has one. Progress shows on the path page, the learning paths page and the dashboard.
  - Learner pages: `/learn`, `/learn/[path]`, `/learn/lesson/[slug]` (Markdown rendered safely: no raw HTML, unsafe links removed).
  - Admin editor `/admin/content`: tree with Draft/Published badges and Publish/Unpublish buttons for paths, courses and lessons; add path/course/module/lesson; lesson editor with Write/Preview; quiz editor (questions, options, correct answers, explanation, pass mark). Every change is audit-logged. Publishing is refused if a quiz question has no correct answer.
  - Sample content (`supabase/seed.sql`): Python path → Python basics → Getting started → 3 lessons as DRAFTS with 3-question quizzes, all marked Sample. Loaded into the dev project `skilio`.
  - Home page: original "skill map" illustration in the hero (no stock photo: the skill's library had nothing relevant and photo sites are unreachable from the build container).
  - Tests: 30 new pgTAP tests (97 total), 2 new API-level tests, 2 new end-to-end flows (admin publishes → learner fails, passes, completes, sees progress; drafts return 404), answer-leak check on the lesson HTML.

- 2026-11-29 — Courses section (tutorial reference layout)
  - `/courses`: cards for Python, NumPy, Pandas and C++. `/courses/<course>/<page>`: course tabs, sidebar table of contents with completion ticks, Previous/Next at top and bottom, labelled example boxes with Copy buttons, "Test yourself" quiz (server-graded, answers hidden until submission), Mark as complete, per-course progress.
  - 41 original pages written as Markdown in `content/tutorials/` (Python 13, NumPy 8, Pandas 9, C++ 11), each with a 2–3 question quiz. Validated by `scripts/tutorials.mjs`; `npm run content:build` generates `supabase/seeds/tutorials.sql` and the app bundle `src/generated/tutorial-content.json`.
  - Pages are published and marked **Sample** (AI-written, please review). Admin can hide a whole course with "Unpublish all lessons".
  - Admin: "Import courses from content files" adds missing pages to the database without overwriting edits.
  - Dev project: NumPy loaded; Python, Pandas and C++ are loaded with the Import button (needs an admin account).
  - Fixed: lesson editor header covered the Publish button on phones.
  - Fixed: quiz answers were cleared after every attempt (React form reset); answers now stay ticked.
  - Fixed: on phones the signed-in pages and course pages were ~650px wide (horizontal menu stretched the layout); every page is now checked to fit the screen.
  - CI run #27: all jobs green (lint, types, unit, build, e2e, database, real-Supabase auth/RLS/publish-to-progress flows, secret scan).

## Decisions log

| Date       | Decision                                                                                                        |
| ---------- | --------------------------------------------------------------------------------------------------------------- |
| 2026-11-29 | Payments: decide later. Mock provider behind `PaymentProvider`.                                                 |
| 2026-11-29 | Grading: self-hosted Piston (the public Piston API is closed to commercial use since 15 Feb 2026).              |
| 2026-11-29 | AI tutor: provider-neutral adapter + mock.                                                                      |
| 2026-11-29 | Age: 13+ to sign up. Hiring, client role and public portfolio are 18+ only.                                     |
| 2026-11-29 | Theme handled with a small built-in script instead of the `next-themes` package (fewer dependencies, no flash). |
| 2026-11-29 | Rate limiting stored in Postgres (no extra paid service such as Redis).                                         |
| 2026-11-29 | Site is marked `noindex` until launch.                                                                          |
| 2026-11-29 | Date of birth in its own private table `profile_private` (option A).                                            |
| 2026-11-29 | Usernames cannot be changed after onboarding (prevents impersonation; revisit later).                           |
| 2026-11-29 | Under-13 sign-ups: the auth account is deleted at once and no details are stored.                               |
| 2026-11-29 | Admin pages return 404 (not 403) to non-admins so the area is not advertised.                                   |
| 2026-11-29 | Quiz answers: hidden until submission; after a fail only right/wrong per question; full answers after a pass.   |
| 2026-11-29 | Lesson slugs are unique site-wide; lessons live at `/learn/lesson/<slug>`.                                      |
| 2026-11-29 | Sample content is seed data (not a migration), so a future production database starts empty.                    |
| 2026-11-29 | Lesson catalogue is public (signed-out visitors can read published lessons); quizzes and progress need sign-in. |
| 2026-11-29 | Courses section reuses the lesson/quiz/progress system: a tutorial is a course, a chapter is a module.          |
| 2026-11-29 | Tutorial pages are authored as Markdown files in the repo; the database is the source of truth after import.    |

## Mocked or unfinished

- Not built yet: code editor and coding problems (Run/Submit), XP, levels, streaks and leaderboard (next milestones).
- Content editor gaps: renaming or reordering paths, courses and modules, moving lessons, and deleting content are not in the UI yet (only by SQL). Lessons cannot be deleted from the UI on purpose for now.
- Completing a lesson awards no XP yet (XP ledger arrives with gamification).
- Courses: no "Try it yourself" runner yet (Python runs in the browser with Pyodide in the code-editor milestone; C++ needs server-side compiling in the grading sandbox). Examples show expected output instead.
- Password-reset and email-confirmation links are not covered by automated tests (they need an inbox). Test them by hand (below).
- Google sign-in is not covered by automated tests (needs real Google credentials). Test by hand after SETUP.md Part E.
- Not built yet: changing date of birth (column `dob_change_count` exists), changing username, changing account type, avatar upload, data export and account deletion (planned milestone 8).
- Supabase's built-in email sender is for testing only (few emails per hour). A real email provider is a paid service: decision needed before launch.
- Content-Security-Policy header is deferred to Phase 1 (it must allow Monaco and Pyodide).
- Old `rate_limits` rows are cleaned only by calling `private.prune_rate_limits()`. Scheduled cleanup (pg_cron) is planned for Phase 1.
- Database tests ran locally against plain Postgres 16 with a stand-in for Supabase roles (the Supabase Docker images are blocked in the build container). The real check is the GitHub Actions database job on Supabase's Postgres 17.

## Open questions

The "unclear rules" from the planning message are still open (freezes, time zone limit, verified project meaning, leaderboard opt-in, certificates, hackathon ties, leads data, learner+client accounts). They must be answered before Phase 1 milestone 6 (gamification).

## Manual test steps: learning content (milestones 2–3)

1. Make yourself admin (SETUP.md Part F) and sign in on the preview site.
2. Left menu → **Content**. You see Python → Python basics → Getting started with 3 lessons marked **Draft** and **Sample**.
3. Click **Edit** on "Your first Python program". Check the text (Write/Preview) and the 3 quiz questions with their correct answers. Change anything and click **Save lesson**.
4. Click **Publish** (top right). The badge becomes **Published**.
5. In a private/incognito window, sign up as a second user (the learner) and finish onboarding.
6. Open **Learn** → **Python**. Only the published lesson is listed. The other two drafts are not visible, and opening `/learn/lesson/making-decisions-with-if` shows "Page not found".
7. Open the lesson. Right-click → **View page source** and search for "Without quotes" (an explanation): it is not there.
8. Click **Mark lesson as complete** → "Pass the quiz first".
9. Answer one question wrong → "Not passed yet", wrong question marked, no correct answers shown.
10. Answer all correctly → "Passed", correct answers and explanations appear. Click **Mark lesson as complete** → "Lesson complete".
11. Go to **Learn → Python** and **Dashboard**: progress shows **1/1 lessons** with a check mark.
12. Back as admin: **Unpublish** the lesson → the learner no longer sees it.

## Manual test steps

Phase 0: [SETUP.md](./SETUP.md) Part C.

Milestone 1 (after SETUP.md Parts A–D and migrations applied):

1. Open the preview site → **Create account** → enter an email and a password like `testpass1` → you see "Check your inbox".
2. Open the email and click the link (same browser) → you land on **Set up your account**.
3. Try a date of birth less than 13 years ago → you are sent back with "You need to be 13 or older"; in Supabase → Authentication → Users the account is gone.
4. Sign up again with another email. Choose **To hire people** with an age of 16 → error "Client accounts are for people aged 18 or over". Change to an adult date → you reach the dashboard.
5. **Profile**: change display name and about text → "Profile saved". Reload → kept.
6. **Privacy and time zone**: tick "Show me on the leaderboard" → saved. Change the time zone → saved. Change it again → refused with the next allowed date.
7. Sign out → open `/dashboard` → you are sent to Sign in. Sign in → back on the dashboard.
8. **Forgot your password?** → enter your email → open the link → choose a new password → dashboard says "Your password was changed".
9. Open `/admin` while not an admin → "Page not found". Do SETUP.md Part F → reload → **Admin** appears; grant **mentor** to another user → button shows ✓ mentor and the audit log shows `role.granted`.
10. In Supabase → **Table Editor** → `user_roles`: only the rows created through the admin page exist.
