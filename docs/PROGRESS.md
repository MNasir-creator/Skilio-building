# Skilio — Progress

## Current status

**Phase 0:** done in CI (all jobs green). Vercel preview still needs the product owner (SETUP.md Parts A–C).
**Phase 1, milestone 1 (accounts and access):** code complete, verified in CI against a local Supabase. Migrations applied to the hosted development project `skilio` on 2026-11-29 (all 6 tables have RLS; Supabase security advisor shows only expected notices). Vercel connection pending.

**Phase 1, milestones 4–5 (problems, Run, Submit):** code complete. Migration `problems` and the 5 sample problems are loaded in the dev project `skilio`. Submit needs an E2B key in Vercel (SETUP.md Part H); until then it answers "Grading is not set up on this server yet" and Run still works.

**Phase 1, milestones 6–7 (XP engine, dashboard, leaderboard):** code complete. Migration `gamification` applied to the dev project `skilio` (19 game settings, skills tagged on all 10 courses/problems; no past work existed to backfill).

**Phase 2 (projects, reviews, teams):** code complete. Migration `projects_teams` and the 2 sample projects are in the dev project `skilio`. To review, someone needs the mentor role (Admin → Users and roles).

**Phase 3 (hackathons):** code complete. Migration `hackathons` applied to the dev project `skilio` on 2026-11-30 (function fingerprints match the repository) with the "City Data Sprint" sample event. Companies organise (account type "company/client"), admins approve, judges need the judge role (Admin → Users and roles).

**Phase 4 (portfolios and hiring):** code complete. Migration `portfolios_hiring` applied to the dev project `skilio` on 2026-11-30 (function fingerprints match the repository), including the private `portfolio` storage bucket.

**Community (profiles, pictures, connections, messages):** code complete. Migration `community` applied to the dev project `skilio` on 2026-11-30 (function fingerprints match the repository), including the private `avatars` bucket.

**Phase 5 (Premium):** code complete in test mode. Migration `premium` applied to the dev project `skilio` on 2026-11-30 (function fingerprints match the repository). No payment provider has approved the business yet, so checkout uses the built-in test provider (no real money); AI Tutor Plus uses a mock model. To turn on checkout on Vercel, add `PAYMENT_WEBHOOK_SECRET` (SETUP.md Part M).

**Phase 6 (business leads):** code complete without an import. Migration `leads` applied to the dev project `skilio` on 2026-11-30 (function fingerprints match the repository), with three fictional leads labelled Sample. The product owner has no lead source with proof of permission yet, so leads are added by hand by admins.

**Design phase, steps 1–2 (brand look and home page):** code complete, no database change. The approved plan uses the product owner's logo, white and very light green, Bricolage Grotesque headings, Atkinson Hyperlegible Next body text and JetBrains Mono for code. The new home page has the "path of growth" particle field (philosophy in `docs/design/path-of-growth.md`) and real counts of courses, lessons and problems. Merged to main. **Step 3 (dashboard, side menu, top bar):** code complete: a "Continue where you left off" card first, a streak card with the last seven days and a five-week activity map, a grouped side menu with icons (one Menu button on phones; admin links stay visible), and a streak/level chip in the top bar. Merged to main. **Step 4 (lessons and problems):** code complete: a green course bar, the current page in solid green, big Previous/Next buttons, a course progress bar and "Try it yourself" on Python examples in lessons (runs in the browser with Pyodide, practice only, no XP); a problem list with search, level, topic and status filters and a solved counter by difficulty; LeetCode-style "Example 1: Input / Output" blocks on each problem. Merged to main. **Step 5 (community, profiles, hiring, course cards):** code complete: every course and path has a generated green cover (a seeded SVG of S-shaped ribbons, the same name always gives the same picture, no stock photos), community and hiring profiles open with a banner and the picture overlapping it, people and talent cards have a banner strip, page titles are bolder, cards rounder, labels no longer in capitals, and big numbers use the heading font. Merged to main. **Step 6 (Premium, leads, admin):** code complete: the Premium page has a cover picture, a highlighted yearly plan and larger prices; leads and admin pages pick up the shared look (filter panels on mint, bold titles, rounded cards). This completes the design phase.

**Content and pictures:** the four courses now have long pages: Python 50, Pandas 30, NumPy 25 and C++ 50 (155 pages, about 180,000 words). Every Python, Pandas and NumPy example is run by `npm run content:check` and its shown output must match; every complete C++ program is compiled with g++ (C++20, warnings as errors) and run the same way, so all 1,448 examples are checked. The home page, sign-in pages and courses use licensed photos and course logos, listed on the Picture credits page (`/credits`). Python, Pandas and NumPy are merged and need **Admin → Content → Update courses from content files** on the dev site to appear; C++ is in review.

**Hire portal:** merged into `main`. Migrations `hiring_needs` and `search_talent_skills` applied to the dev project `skilio` on 2026-12-13. Hiring accounts land on `/hire` after setup and sign-in instead of `/dashboard`.

**Calls no longer drop between the Hire portal and the main site:** merged into `main` (pull request 20). No migration.

**Get hired, name search fix and call relay:** merged into `main` (pull request 16). Migration `search_literal_underscores` applied to the dev project `skilio` on 2026-12-13 (version matches the repository; signed-out visitors still cannot search).

**Data Science career track (pull request 21, by Talha Ali; brought up to date with `main` in pull request 25):** code complete, in review. After merge: apply migration `career_track_skills` to `skilio`, then **Admin → Content → Update courses from content files**. Four new courses (Statistics, SQL, Data visualization, Machine learning; 8 pages each) and a course tree at `/learn/tracks/data-science`. After merge: apply migration `career_track_skills` to the dev project `skilio`, then **Admin → Content → Update courses from content files**.

**Practice problems and explanations:** pull request 18 merged into `main`. Migration `problem_explanations` applied to the dev project `skilio` on 2026-12-13 (version matches the repository) and `supabase/seeds/problems.sql` from that merge loaded: 155 problems, 155 explanations; submissions and XP untouched. The original-examples fix (pull request 19) is merged and the seed from that merge was loaded again on 2026-12-13 (155 problems, 155 explanations; no old examples left).

**Video calls through LiveKit:** merged into `main` and working on the live site (confirmed by the product owner on 2026-12-13 after a new LiveKit key was pasted on Vercel; `/api/health/calls` on a preview build reports `"keys":"accepted"`). The check page itself is on `claude/vigilant-bardeen-goz3wm`, not merged yet.

**Client and learner messages and video calls:** merged into `main`; migration `hire_chat_calls` is applied to the dev project `skilio`. **Before LiveKit, no TURN relay was set up on the live site**, so video only connects when both networks allow a direct connection; on mobile data and many home routers the call stays on "Connecting" and then fails. Fix: SETUP.md Part N.

**Success celebration:** code complete, no database change. A short confetti burst when a quiz is passed or a submitted solution is accepted. Not shown for Run, or when reduced motion is on.

**Quick search, reading bar and scroll reveal:** code complete, no database change. Ctrl+K or the header button jumps to a main page or course (not to single problems or lessons). Lesson pages have a reading progress bar and a back-to-top button. Home page sections fade up on scroll where the browser supports it and reduced motion is off.

**Surprise me:** code complete, no database change. A button on the Problems page opens a random problem from the filtered list, unsolved ones first.

## Done

- 2026-12-14 — Data Science career track (branch `feature/career-tracks`):
  - **Career tracks** section on **Learning paths** (`/learn`) and a tree page per track (`/learn/tracks/<slug>`). The Data Science tree: Python → NumPy → Pandas, which branches into Statistics → Machine learning and into Data visualization; SQL is a second branch from Python. Each course shows why it is on the track, its lessons and (signed in) the learner's progress; the first unfinished course whose parent is finished (or a started one) is marked **Next step**. Courses that are not published yet show as "Coming soon" without a link. Nothing is locked.
  - Tracks are config, not database rows: `src/config/tracks.ts`. Adding a field (for example Web development) means writing its courses in `content/tutorials` and adding one entry there; `tests/unit/tracks.test.tsx` checks every course in a track exists. Steps in `content/tutorials/README.md`.
  - Four new courses, labelled Sample like the others, 8 pages each with quizzes: **Statistics** (averages, spread, distributions, probability, correlation, confidence intervals and A/B tests, t-tests and chi-square), **SQL** (SELECT to window functions, run with Python's built-in sqlite3, and SQL from Pandas), **Data visualization** (Matplotlib: chart types, honest design, subplots, heatmaps, time series, Pandas plotting; 33 SVG charts made from the code on each page) and **Machine learning** (scikit-learn: k-NN, overfitting, linear and logistic regression, metrics, trees and forests, pipelines, cross-validation, k-means). Every example was run and its shown output is the real output (`npm run content:check statistics sql data-visualization machine-learning`, needs matplotlib, scikit-learn and scipy installed). "Try it yourself" works on them, because Pyodide loads these packages.
  - New banners in the same style as the others (`public/covers/{statistics,sql,dataviz,ml}-1280.webp`). Lesson images get a frame and white background so charts also read in dark mode.
  - Migration `career_track_skills` adds the skills Statistics, SQL, Data visualization and Machine learning (positions 5–8), so XP from the new courses goes to them. pgTAP `16_career_track_skills`. New paths are added after C++ (positions 5–8), so existing paths keep their order.
  - Tests: 14 unit tests (config, next-step rules, tree rendering), banner and tutorial tests extended, a unit test that quiz options never contain the word "correct" (the database test forbids it), and an e2e test of the tree page with axe.
- 2026-12-13 — Calls keep going on every page:
  - **The bug:** the signed-in area and the Hire portal each started their own call system. Moving from one to the other (for example **Main site** in the portal, or **Hire portal** in the menu) closed the first one, and closing it hung up the call. Public pages such as `/courses` had no call system at all.
  - **The fix:** one call system for the whole site, in the root layout (`src/components/calls/call-root.tsx`), which stays in place on every page change. The signed-in area and the Hire portal hand it who is signed in (`CallSessionSeed`), so calls are ready straight away there; on public pages it asks the server (`callSessionAction`), tries again a few times if the server does not answer, and asks again only when the person signed in on this browser changes. Signing out, or someone else signing in, still ends a call. Incoming calls now ring on every page, public pages included.
  - **Minimise:** the call screen covered the whole page with no way out but the browser's Back button. A new **Minimise call** button shrinks it to a small window in the corner (their video, name, timer, mute, back to full screen, hang up), so people can use the site during a call.
  - The call screen no longer says video goes "straight between your two devices" when it goes through LiveKit.
  - Tests: a new Playwright test makes a real call, minimises it and moves the client from a chat to the Hire portal, back to the dashboard and on to the home page; both videos keep playing and the call stays active the whole time (desktop and phone, with and without LiveKit). Unit tests for the minimised window, the privacy wording and the call session (signed out, public page, signed-in page with no request, retry, not set up yet). Call buttons now read the call state from a small store instead of a changing React context value: with the call system at the top of every page, a changing value made React redraw parts of pages still streaming in (seen as two copies of the same text for a moment in other tests).
- 2026-12-13 — Original examples for 8 practice problems: 014, 055, 057, 060, 063, 076, 101 and 102 used the exact example inputs of well-known LeetCode problems. Their statements, sample tests and explanation walkthroughs now use new inputs, with the answers worked out by each problem's reference solution. One hidden test in 017 changed the same way (same answer). Grader tests: all 155 solutions still accepted, all starters still rejected.
- 2026-12-13 — 150 new practice problems with explanations (branch `feature/practice-problems`):
  - Problems 006–155 in `content/problems/`: 56 easy, 53 medium, 41 hard (130 Python, 10 NumPy, 10 Pandas). Original wording on classic interview patterns (two pointers, sliding window, stacks, heaps, binary search, graphs, dynamic programming, union-find, Fenwick tree, NumPy broadcasting, Pandas groupby/pivot/merge/rolling). Every problem is labelled Sample like the first five.
  - Every problem has `explanation.md`: the idea, steps, a worked example, common mistakes, the full solution and its time and memory cost. The first five got one too, and their folders are now `001-`…`005-` (slugs unchanged).
  - New table `problem_explanations` (migration `problem_explanations`): a learner can read a problem's explanation only after one of their own submissions for it is **accepted** (RLS). The problem page has a new **Explanation** tab that shows a lock until then.
  - Tests were made by running each reference solution; a separate slow brute-force solution had to agree on every test, and the starter code must fail at least one. No test value is above 2^53 (JSON numbers in JavaScript lose precision beyond that).
  - Tests: 14 pgTAP tests (`15_problem_explanations`), grader tests for all 155 problems (solution accepted, starter not), the repo guard now also covers `problem_explanations`, and the problems Playwright test checks the locked and unlocked tab.
- 2026-12-13 — Course banners: the product owner's Python, NumPy, Pandas and C++ banners (resized to 1280 px WebP in `public/covers`) now show on the course cards in **Courses** and **Learning paths**. They replace the drawn covers and the white logo badge on those cards; other cards (people, Premium) keep their drawn covers, and a path without a banner falls back to one. Credited on **Picture credits**. Unit test `course-banners.test.ts`.
- 2026-12-13 — Calls still stuck on "Connecting" after the LiveKit merge. Added `/api/health/calls` (mode, LiveKit host, whether LiveKit accepts the key and secret; never the values; checked at most once a minute). It showed the address was right but LiveKit rejected the key and secret saved on Vercel; the product owner made a new key and pasted it again. `LIVEKIT_URL` pasted as https:// or in quotes now also works.
- 2026-12-13 — Video calls through LiveKit (branch `claude/vigilant-bardeen-goz3wm`):
  - Ringing, Accept, Decline and call records are unchanged (database `hire_calls`). When LiveKit is set up, the caller stores the marker `livekit:v1` instead of connection details, and once the call is answered both sides join the room `hire-call-<call id>`. An incoming call follows the caller's choice.
  - `src/server/livekit.ts` makes a 10-minute join pass (one room, camera and microphone only, no data, no room admin). `getLiveKitJoin` gives one only to the caller or callee of a call that is active right now, rate limited. The secret stays on the server.
  - `src/lib/livekit-call.ts` joins the room and hands the other person's tracks to the existing call screen; `livekit-client` loads only when a call starts. Reconnecting and a lost connection show as before.
  - Tests: 7 unit tests (settings, pass contents, who gets a pass). The existing call e2e now checks which way the video went; it passed through a local LiveKit server (Docker, dev keys) on desktop and mobile, and still passes without LiveKit. CI runs it both ways.
- 2026-12-13 — Get hired (branch `claude/vigilant-bardeen-goz3wm`):
  - Diagnosis on `skilio`: none of the 3 learner accounts had a portfolio row, so hirers saw nobody. Nothing was broken; the switch was hard to find. Everyone stays private until they say yes (rule 10).
  - `/get-hired` (learners): "Let hirers find me" / "Hide me from hirers" (`setHireVisibilityAction`, rate limited, audited; the database still refuses it for under-18s), a "Stand out" checklist and a hire request summary. Under-18s see why they cannot be listed; hiring accounts are sent to the Hire portal.
  - Sign-up: learners can tick "Let people who hire find me" (shown only while "To learn and practise" is chosen; ignored for under-18s). Dashboard card "Want to be hired?" while hidden. Hire portal empty states explain that only people who chose to be found appear.
  - Migration `20261213170000_search_literal_underscores`: `private.contains_pattern()` escapes `\`, `%` and `_` instead of deleting `%` and `_`; `search_talent` also matches usernames; `community_search` uses the same rule. pgTAP `14_search_literal_underscores` (10 tests).
  - Video calls: `cloudflareTurnServer()` gets short-lived relay credentials from Cloudflare (port 53 addresses dropped, 4 s timeout, falls back to STUN), used when our own `WEBRTC_TURN_*` relay is not set. `callServersPerUser` rate limit. After the answer, "Connecting" gives up after 25 seconds with a message about blocking networks.
  - Tests: 4 unit tests for the Cloudflare relay, e2e `get-hired.spec.ts` (sign-up opt-in, one-click on/off, hirer finds by username with "_", under-18 never listed).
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

- 2026-11-29 — Phase 1, milestones 4–5: coding problems with Run and Submit
  - Migration `problems`: `problems`, `problem_sample_tests` (public), `problem_hidden_tests` and `problem_grading` (no grants: server only), `submissions` (owner read; written only by `start_submission` / `finish_submission`; finished rows can never be edited; one running submission per learner).
  - Pages: `/problems` (list with difficulty, topic, Solved tick) and `/problems/<slug>` (statement, examples, Monaco editor, Run, Stop, Submit, results, submission history). Unsent code is kept as a draft in the browser.
  - Run: Pyodide 314.0.8 in a Web Worker, sample tests only, 10 s timeout, Stop button (the worker is killed and restarted), output cap. Awards nothing.
  - Submit: graded on the server. The sandbox gets the code and test inputs only; expected outputs stay on the server, which decides pass/fail. Hidden tests show only "Hidden test N: passed/failed". Rate limits 10 per minute and 200 per day.
  - Sandbox: `E2BGrader` (production, internet off, fresh micro-VM per submission) and `DockerGrader` (CI: no network, read-only, no capabilities, unprivileged user, memory and process limits). Same runner: one child process per test with time, memory, CPU, file and process limits.
  - 5 sample problems (marked Sample): Sum of even numbers, Word counts (Python), Moving average (NumPy), Revenue by city, Monthly revenue growth (Pandas), each with 2–3 examples and 4–7 hidden tests.
  - Tests: 29 new pgTAP tests (126 total), 21 new unit tests (grading, comparison, forged sandbox output, Run timeout/Stop, repo guards that answers never reach browser code), 30 grader tests with real Python (every reference solution passes, every starter fails, 15 attacks blocked), 4 new end-to-end flows (submit wrong → Wrong answer, correct → Accepted, history, infinite loop → Time limit; hidden tests absent from the page HTML).
  - Fixed during testing: whole numbers were compared with float tolerance, so for large inputs `7x` counted as equal to `7x + 3`. Whole numbers now must match exactly.
  - Fixed during testing: the results panel's Expected/Your result list had invalid markup for screen readers (caught by axe in CI).
  - CI runs #37/#38: all six jobs green, including Submit graded end to end in the Docker sandbox (wrong → Wrong answer, correct → Accepted, infinite loop → Time limit) and the 30 grader attack tests.

- 2026-11-29 — Phase 1, milestones 6–7: XP engine, levels, streaks, medals, dashboard, leaderboard
  - Migration `gamification`: `game_settings` (all 19 game values, admin-editable, audited), `skills` + `activity_skills` (one primary skill per course/problem), append-only `xp_ledger` (unique idempotency key; updates and deletes refused even for the owner, except the cascade when a learner deletes their account), caches `user_stats` / `user_skill_stats`, `streak_days` (active/frozen), `user_medals`.
  - XP is awarded only by database triggers in the same transaction as the event: passed quiz attempt (20), lesson completion (10), accepted submission (30/60/120 by difficulty). Each award first locks the learner's stats row, so simultaneous requests queue; the unique key makes repeats award nothing.
  - Streaks: a day counts on the first _new_ pass of a quiz or problem that local day (saved time zone). Each missed day uses one freeze when the learner returns; frozen days keep the streak but don't lengthen it. Every 7th day: +20 XP and +1 freeze (max 2). A local date at or before the last counted one never counts (time zone changes can't farm days).
  - Medals: Bronze at level 5. Silver/Gold also need verified projects, which are fixed at 0 until Phase 5.
  - `rebuild_user_stats()` recalculates everything from the ledger and streak days; tests prove it equals the running totals. Changing point/level/medal settings recalculates every learner.
  - Past work earned XP once in the migration (same keys, so nothing can double); no streak days were invented.
  - Dashboard: level with progress to the next level, XP and points, streak with today's state and freezes, medals (Silver/Gold locked with what they need), skill levels, recent XP, next lesson. "+N XP" shows right after passing a quiz or solving a problem.
  - `/leaderboard`: this week (from Monday 00:00 UTC) and all time; signed-in users only; lists only learners who opted in; a hidden learner sees how to opt in.
  - `/admin/game`: edit every game value within safe limits; every change audit-logged. The time zone cooldown now comes from game settings too.
  - Tests: 66 new pgTAP tests (192 total) for levels 5/12/25 boundaries, duplicates, missed days with 0/1/2 freezes, freeze cap, 7th-day bonus, UTC+14/UTC−12, time zone change, rebuild = incremental, triggers, account deletion, and every browser write path refused. 29 new unit tests (levels up to 1000, local midnight, daylight saving, leap years, streak state today). 20 parallel requests checked locally against Postgres and in CI through the real API (`tests/integration/xp-api.test.ts`). End-to-end: solve → +30 XP once → dashboard → opt in → on the leaderboard.
  - Found and fixed while building: deleting an account would have been blocked by the append-only ledger; screen readers could not read the freeze count.
  - CI runs #45/#46: all jobs green, including 20 simultaneous API requests awarding XP once and the full solve → dashboard → leaderboard flow.

- 2026-11-30 — Phase 2: projects, rubric reviews, teams
  - Migration `projects_teams`: projects (guided / real-world, solo or team), steps, rubric criteria (weights), submissions, reviews and review scores (never edited), verified projects (per learner and per team), teams, members (former members kept), invites (by username, or by a link whose token is stored only as a hash), task board, chat, GitHub repository links, contributions, append-only team XP ledger and team stats with tiers. RLS on every table.
  - Reviews: mentors or admins score each criterion 0–4. Pass = at least the project's pass mark (70%) of the weighted points and no criterion at 0. Enforced in `review_submission()`, which also refuses every conflict: own work, a team the reviewer is or ever was in, work they contributed to, or a current teammate's solo work. The review queue never lists conflicted work, and opening one gives 404.
  - Awards on a pass, each once (unique keys, row locks): personal XP to the solo submitter or to each team member with an accepted contribution (guided 200 / real-world 400); team XP 500 only if at least 2 members have accepted contributions; team tiers Bronze 1,000 / Silver 5,000 / Gold 15,000. Verified projects still count 0 toward medals (switch `medal.count_verified_projects` for Phase 5).
  - Teams: create, invite by username or link (7 days, one active link), accept/decline, roles owner/maintainer/member, hand over ownership, remove, leave (the owner must hand over first), up to 6 members. Nobody accepts their own contribution. Chat is live (Supabase Realtime, RLS decides who receives), plain text, rate-limited, earns nothing.
  - Pages: `/projects`, `/projects/[slug]` (brief, steps, rubric, submit, reviews), `/teams`, `/teams/[id]` (board, chat, projects and contributions, members), `/teams/join/[token]` (joining needs a button press), `/review`, `/review/[id]` (rubric scoring with a live pass/fail preview).
  - Sample content: "Clean and summarise a sales file" (guided, solo) and "Team: city weather report" (real-world, team), both marked Sample, in `content/projects/`.
  - Tests: 93 new pgTAP tests (285 total) covering every table's RLS, invites, roles, links, chat, contributions, all reviewer conflicts, scoring rules and once-only awards; 19 unit tests (GitHub link rules match the database on 12 cases); 6 simultaneous reviews checked locally (1 succeeds, 5 refused, awards once) and through the real API in CI; end-to-end: two learners complete a team project, live chat, a mentor-teammate cannot review it, an independent mentor passes it, and the exact awards appear once.

- 2026-11-30 — Phase 3: hackathons
  - Migration `hackathons`: events (draft → waiting for approval → published → results published, or cancelled), rubric criteria with weights, announcements, judges, registrations (solo or team), entries (GitHub repository, optional https demo), judge scores and written feedback, results and event medals (both append-only). Team contributions can now point at a hackathon instead of a project. RLS on every table.
  - Organisers: company accounts and admins. A company's event is sent to an admin for approval and stays invisible until published; publishing needs a rubric. Dates are typed in the organiser's own time zone and stored in UTC.
  - Deadlines are checked by the database clock: registration only between opens and closes; entries can be submitted and updated until the deadline; scoring only after the deadline and until results are published; results only after the deadline, once.
  - Judges: need the judge role, are assigned per event, can't register for it, and never see or score an entry they are or were part of. Scores and feedback are readable only by the judge who wrote them and by the organiser; every write goes through `save_judge_scores()`.
  - Ranking: each judge's weighted percentage, averaged over judges (complete score sheets only). Ties: higher average on criterion 1 (the most important), then the earlier submission. Top 3 get Gold/Silver/Bronze event medals (every team member who was in the team at the deadline). Each scored team entry with accepted hackathon contributions from 2+ members gets 300 team XP once.
  - The public sees final rank and total score; entrants see the written feedback on their own entry without judge names.
  - Pages: `/hackathons`, `/hackathons/[slug]` (timeline, announcements, brief, prizes, rubric, register, submit, results, feedback), `/organize`, `/organize/new`, `/organize/[id]` (status and approval, entries with private standings, judges, rubric, announcements, details), `/judge`, `/judge/[id]`, `/judge/[id]/[entry]`. Header link "Hackathons"; menu items Organise and Judging appear for the right people; hackathon medals on the dashboard.
  - Tests: 73 pgTAP tests (358 total) for a full event, every time window, judge conflicts, score privacy, tie-breaks and once-only awards; 11 unit tests (dates, time zones, form rules); 5 integration tests through the real API (company → approval → registration → entries → scoring → results → medals and team XP, and outsiders, entrants and signed-out visitors cannot read, insert, change or publish scores); a browser test on desktop and mobile of the whole event with accessibility checks, including non-judges getting "Page not found" on judging and organiser pages.
  - Fixed on the way: live chat test flaked on a freshly started Realtime (warm-up added; delivery itself works); the team page's "What did you do?" field had no label (duplicate id); linking a repository showed no message. The Phase 2 browser test now runs to the end for the first time.

- 2026-11-30 — Phase 4: portfolios and hiring
  - Migration `portfolios_hiring`: portfolios (off by default), contact details in their own owner-only table, projects, qualifications, files (private bucket), company details, blocks, hire requests, reviews, notifications, reports, hiring suspensions. RLS on every table.
  - Portfolios: only adult learners can switch one on (checked by a database trigger, and again whenever the page or search is read). A portfolio is listed only while it is on, its owner is an adult learner, it is not hidden by a moderator and its owner is not suspended. Blocked people never see each other. Job status (looking for work, employed and open, employed and not looking, student, freelancer), city/country and qualifications are each shown to everyone or to signed-in clients only, as the learner chooses. Skills and verified work (mentor-passed projects, hackathon medals) come from the platform, not self-assessment.
  - Files: PDF, PNG, JPG or WebP, up to 10 MB each, 20 per learner. The browser uploads straight to the private bucket with a one-time link for a path the server chose; the server then reads the first bytes and deletes anything that is not really one of those types. Files open through `/api/portfolio-files/<id>`, which asks the database whether this visitor may see it and then hands out a 60-second download link.
  - Hiring: clients (adults) search with skill and level, job status, country, verified-only and minimum rating filters; send a request; the learner accepts or declines. Contact details reach only the client of an accepted request (and disappear again if either side blocks). Either side marks the job finished; then the client leaves one 1–5 star review; the learner can reply once.
  - Safety: report a profile, review or request; block from the portfolio or a request; admins get a notification and a queue at `/admin/moderation` to dismiss, hide or show a portfolio or review, and suspend or restore hiring. Every action is audit-logged and the person is notified. Notifications live in the app (bell in the header, `/notifications`).
  - Pages: `/settings/portfolio`, `/settings/company`, `/u/[username]`, `/talent`, `/requests`, `/notifications`, `/admin/moderation`; blocked people listed in Privacy settings.
  - Tests: 87 pgTAP tests (445 total) for every privacy rule, minors, contact details, blocks, reviews, notifications and moderation; 9 unit tests (file type sniffing, file names, forms); 7 integration tests through the real API for the "done when" rules, the closed file bucket and forged writes; a browser test on desktop and mobile of the whole flow with accessibility checks.
  - Also: team chat now also catches up every 5 seconds, so a message that Realtime drops after a quiet spell still appears.

- 2026-11-30 — Community: directory, full profiles, pictures, connections and messages
  - Migration `community`: community profiles (off by default, adult learners only), connections (pending, accepted, declined; one live connection per pair; 30-day wait after a decline), direct messages (Realtime). Profile pictures in a private `avatars` bucket; the browser can no longer set the picture path, only the server after checking the image.
  - `/community`: signed-in adults search by name or headline, skill and minimum skill level, overall level, verified work, client rating and "open to collaborate". Cards show the picture, level, top skills, rating, verified count and connection state. Clients can browse it too; "Find talent" stays the hiring search.
  - `/people/[username]`: level, XP, streaks, lessons, courses and problems completed, hackathons entered, skill levels, medals, verified projects, hackathon medals, best team tier and client reviews. Connect with a note, accept or decline, message, invite to one of your teams, report, block, and a link to the hiring portfolio when it is visible.
  - Pictures: PNG, JPG or WebP up to 2 MB, checked by their bytes, shown on the dashboard, the side menu, profiles, cards and conversations, and only to people who may see that person (their community or portfolio viewers, connections, current teammates, the other side of a hire request).
  - `/messages`: requests, conversations with unread markers, one-to-one chat (live, plus a catch-up every 5 seconds), end a connection. One unread notification per conversation, not per message.
  - Moderation: admins can hide or show a community profile from a report; reports can be filed from community profiles.
  - The side menu dropped the duplicate Notifications and Learning paths items and scrolls within the screen (admin links had moved out of reach).
  - Tests: 61 pgTAP tests (506 total), 6 unit tests (148 total), 4 integration tests (35 total), a browser test on desktop and mobile.

- 2026-11-30 — Phase 5: Premium (test mode)
  - Migration `premium`: checkout sessions, subscriptions (active, past due, cancelled, expired; cancel at period end), payment events (stored once per provider event id), AI usage (append-only), certificates (unique 12-character codes). RLS on every table: members read only their own rows; payment events are not readable at all; only server functions write.
  - Payments: `PaymentProvider` interface; a built-in test provider until one approves the business. Prices come from settings ($9 monthly, $90 yearly). `/api/webhooks/payments` checks an HMAC signature with a 5-minute window, a strict event shape, then the database applies each event once and never lets an older event overwrite a newer state. The test checkout sends signed events through the same path.
  - Premium is on only while a subscription is active and its paid period has not ended. Cancelling keeps Premium until the period ends; a failed payment (past due) or expiry ends it; a late renewal cannot revive an expired subscription.
  - AI Tutor Plus (`AiProvider` interface, mock model; `AI_PROVIDER`/`AI_MODEL`): `/api/tutor` answers 401 signed out and 403 for free members; the database checks Premium, 30 messages a day and 300 a month per member, the $50 monthly site budget, two hints before a full walkthrough, and refuses hackathon work. The tutor reads only a lesson's text or a problem's statement and sample tests, plus the member's own code.
  - Certificates: Premium members claim one per finished course or mentor-verified project; anyone can check a code at `/verify/<code>` (holder name, title, date, valid or revoked); admins revoke at Admin → Certificates.
  - Pages: `/premium`, `/checkout/test/<id>`, Settings → Billing, `/certificates`, `/verify`, `/verify/<code>`, `/admin/certificates`; tutor panels on lessons and problems; Premium prices and AI limits in Admin → Game settings.
  - Settings pages now share tabs (Profile, Privacy, Portfolio or Company, Billing), so the side menu has one Settings item. Primary button hover keeps 4.5:1 text contrast.
  - Tests: 60 pgTAP tests (566 total) for successful, failed, repeated, cancelled, expired and out-of-order events, free members refused by every premium function, caps, hints-first, hackathons and certificates; 7 unit tests (155 total) for signatures and event shape; a browser test on desktop and mobile covering free refusals over HTTP, declined and paid checkout, the tutor, a certificate and its public page, forged and repeated webhooks, cancellation and expiry.

- 2026-11-30 — Phase 6: business leads (Premium), no import
  - Migration `leads`: listings (business, industry, city, country, summary, website, contact person, email, phone) that must record a source, lawful basis (consent, contract or licence, legitimate interest, public register), proof, date checked and expiry; admin review before listing; expired listings hidden automatically. No lead table is readable or writable from the browser.
  - `/leads` (Premium only): search by text, industry, country and city without contact details; "Open contact details" shows them and counts towards the monthly limit (50 different leads; opening one again is free). Every opening is written to an append-only access log that only admins see.
  - `/remove-my-data` (public, no login, 5 requests per hour per connection): a request matching a listing's email or website hides it at once; the requester is never told whether anything matched. Admins confirm or restore at Admin → Leads, with a 7-day due date (overdue requests are marked).
  - `/admin/leads`: add a lead (with permission fields), approve or reject, the removal queue, all listings with their status, the latest 50 views. Limits and the deadline are in Game settings. Footer link "Remove a business listing".
  - Admin tools now sit near the top of the side menu so they stay on screen.
  - Tests: 51 pgTAP tests (617 total), 4 unit tests (159 total), a browser test on desktop and mobile (free refused, admin adds and approves, Premium opens a lead counted and logged, a signed-out removal request hides it at once, the admin removes it).
- 2026-11-30 — Pull request #2 (Phase 4, Community, Phase 5) merged into main after every check passed.

- 2026-12-02 — Pictures and longer courses:
  - Photos for the home page and sign-in pages, and logos for the four courses, downloaded from Wikimedia Commons with their licences, listed on `/credits` (linked from the footer).
  - Python course rewritten as 50 long pages, Pandas as 30, NumPy as 25 and C++ as 50. Old pages keep their addresses; their recorded original versions (`content/tutorials/previous-versions.json`) let the update button replace only pages nobody has edited.
  - "Update courses from content files" (Admin → Content) adds new pages, moves pages into the new order and updates unedited pages, and reports what it changed. Edited pages are kept as they are.
  - `npm run content:check` runs every example and compares its output; it now also compiles and runs C++ examples. New code-box kinds: `cpp-error` (an example that must fail to compile), `console` (a sample run where the user types input; not checked), and labels for CMake and CSV boxes.

- 2026-12-12 — Client and learner messages and video calls (on an accepted hire request):
  - Migration `hire_chat_calls`: `hire_messages` and `hire_calls` (RLS: only the two sides read; writes only through service_role functions that re-check the request is accepted, blocks and suspensions). A finished request keeps its messages readable but takes no new ones. One live call per request; a new call replaces a stuck one. Call offers and answers (which hold network addresses) are wiped when a call stops. Finishing, withdrawing or blocking ends a live call. One notification per conversation for messages and for calls.
  - `/requests/<id>`: conversation page with live messages (Realtime plus a catch-up every few seconds) and a Video call button. Hire request cards show "Message" and "Video call" once accepted, "Read conversation" once finished.
  - Video calls are peer-to-peer WebRTC: the browser gathers all its network candidates, sends one offer through a server action, the other browser sends one answer, and audio/video never pass through our servers. Free public STUN servers (Google, Cloudflare); `WEBRTC_ICE_SERVERS` can add a TURN relay. A call provider in the signed-in layout rings on any page (soft Web Audio ring, ringing card with Accept/Decline), then a full-screen call with mute, camera and hang-up, a call timer, and clear messages for declined, missed, failed and ended calls. Unanswered calls stop after 45 seconds (the database refuses answers after 60).
  - `Permissions-Policy` now allows camera and microphone for this site only (`self`); they stay blocked for embedded content.
  - Community direct messages and hire messages share one `ChatThread` component. Message times no longer use faded text (it failed the 4.5:1 contrast check).
  - Tests: 57 pgTAP tests (`11_hire_chat_calls`), unit tests for offers, ICE settings and call helpers, and a two-browser Playwright test with fake cameras that checks live messages, a real connected video call both ways, mute/camera state, hang-up, decline, privacy for outsiders and a finished job (desktop and mobile).
- 2026-12-13 — Review fixes for messages and video calls (same branch, before merge):
  - A late answer now closes the call as missed and stays closed (before, the error rolled the close back and the call stayed "ringing").
  - Blocking someone, or an admin suspending hiring for someone, ends their live calls at once (triggers on `blocks` and `hiring_restrictions`). Before, only pending requests were closed, so an accepted request kept a call going.
  - Accepting a call can no longer decline it: the ringing-call catch-up skips the call being accepted.
  - Closing or leaving the tab mid-call ends the call for both sides: the page sends a beacon to `POST /api/hire-calls/end` (signed-in session, only the two sides, same-site only, rate limited). A ringing card that times out also closes the call as missed in the database.
  - New call status `failed`: if the callee's camera or microphone cannot start, the caller sees "They could not join…" instead of "They declined the call."
  - TURN passwords no longer go to browsers as fixed values. `WEBRTC_ICE_SERVERS` takes public STUN servers only (entries with a password are refused); a relay uses `WEBRTC_TURN_URLS` and `WEBRTC_TURN_SECRET`, and each person gets a password that expires after 4 hours, fetched only when a call starts.
  - Tests: 66 pgTAP tests (late answer, timeout and camera-failure reasons, block and suspension end live calls), unit tests for TURN passwords and hang-up reasons, and a new two-browser test: closing the tab mid-call ends it on the other side and wipes the connection details, a hang-up from another site is refused (403), and accepting is not undone.

- 2026-12-13 — Sign-in fixes (found in the live site's logs):
  - Sign-ups were failing because Supabase's built-in email sender (about 2 emails an hour) ran out. The sign-up, password reset and resend forms now say so plainly instead of "We could not create your account".
  - Signing in with an unconfirmed email now offers **Send the confirmation link again** (rate limited: 5 an hour per address, 3 per email; same answer whether or not the email has an account).
  - A wrong password now also suggests Continue with Google, for people who signed up with Google.
  - A cancelled or failed Google sign-in now says "Google sign-in did not finish" instead of "That link is invalid or has expired".
  - Sign-ups per connection raised from 5 to 10 an hour (friends testing from one connection hit the limit).
  - Migration `audit_log_grant`: trusted server code could not write the audit log on the dev project (every entry failed with "permission denied", for example on picture changes). Browsers still have no access.
  - Google sign-in was switched off in Supabase ("provider is not enabled"); the steps to switch it on are in `docs/SETUP.md` Part E, including publishing the Google app so everyone can use it.
  - Tests: 2 pgTAP tests (server can write and read the audit log), 2 new browser tests (unconfirmed email and resend; cancelled Google sign-in), desktop and mobile.
- 2026-12-13 — Hire portal (a separate workspace for people who hire):
  - Sign-in and sign-up have "I want to learn / I want to hire". Hiring mode switches the whole window to the portal look (`[data-portal="hire"]` tokens in `globals.css`), with its own picture and text, and onboarding preselects "To hire people". Hiring accounts land on `/hire` after setup and sign-in.
  - `/hire` (Discover talent): skill chips, filters (name or headline, skill, level, job status, country, rating, verified work), talent cards, loading/empty/error states. With saved hiring needs and no filters, matches show first. Only adults who switched their portfolio on appear (the existing `search_talent` rules).
  - `/hire/needs`: what talent the hirer wants (up to 8 skills, minimum level, job status, country, a private note). Migration `hiring_needs`: `client_hiring_needs`, RLS so only the owner reads it and only active clients write their own row.
  - `/hire/talent/<username>`: profile summary with checked skills and work, and the invitation form; after acceptance, Message and Video call.
  - `/hire/requests` and `/hire/requests/<id>`: invitations grouped as Talking now / Waiting / Past, with the same messages and video calls as the main site.
  - Learners who open `/hire` see a short explanation instead. Clients get "Hire portal" in the main menu and a banner on the dashboard.
  - Review fix: "Matches for your hiring needs" searches all saved skills (up to 8) in one query (migration `search_talent_skills`: `search_talent` takes `p_skills`, people with more of the skills come first), so paging is exact. Before, one search per skill was merged, which hid people after the first 20 and used only 4 skills. Hiring accounts that sign in with Google also land on `/hire`.
  - Tests: 15 pgTAP tests (`12_hiring_needs`), unit tests for the hiring needs schema and the audience switch, and a Playwright test from "I want to hire" to a live chat (desktop and mobile, axe checks). The portfolios test now expects clients to land on `/hire`.

## Decisions log

| Date       | Decision                                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------------ |
| 2026-12-14 | Career tracks are a config file (`src/config/tracks.ts`), not tables: a fixed tree, reviewed in code, no admin UI. |
| 2026-12-13 | Problem explanations unlock only after the learner's own accepted submission (RLS), never before.                  |
| 2026-12-13 | Hire portal is a separate area of the same app (`/hire`, own look), not a second site or domain.                   |
| 2026-12-12 | Video calls: browser WebRTC with Supabase Realtime signalling (free). Jitsi/JaaS, Daily, LiveKit need accounts.    |
| 2026-11-29 | Payments: decide later. Mock provider behind `PaymentProvider`.                                                    |
| 2026-11-29 | Grading: self-hosted Piston (the public Piston API is closed to commercial use since 15 Feb 2026).                 |
| 2026-11-29 | Grading changed to **E2B** (paid, per second) at the product owner's request; Docker backend for CI.               |
| 2026-11-29 | Expected outputs never enter the sandbox; the server compares return values. Forging a pass = solving it.          |
| 2026-11-29 | Hidden tests show only number + status; their inputs, outputs and error messages are never returned.               |
| 2026-11-29 | Problem content lives in `content/problems/`; the seed keeps tests in sync, admin publish choice is kept.          |
| 2026-11-29 | Freezes: one per missed day; frozen days keep but don't lengthen a streak or count toward the 7th-day bonus.       |
| 2026-11-29 | Streak days count only for first-ever passes of a quiz or problem (no farming by repeating old work).              |
| 2026-11-29 | Past work earns XP once at launch of the XP engine; no past streak days.                                           |
| 2026-11-29 | Leaderboard: signed-in users only, opt-in, weekly board resets Monday 00:00 UTC.                                   |
| 2026-11-29 | XP is awarded by database triggers (not app code), so no code path can skip or double an award.                    |
| 2026-11-29 | A broken streak keeps unused freezes. Medals are permanent once earned.                                            |
| 2026-11-30 | Team project personal XP: every member with an accepted contribution on it, once each.                             |
| 2026-11-30 | Verified projects keep counting 0 toward Silver/Gold until Phase 5 (one setting switches it on).                   |
| 2026-11-30 | Rubric: 0–4 per criterion, pass at 70% of weighted points with no zero; pass mark per project.                     |
| 2026-11-30 | Work stays on the feature branch; the product owner merges pull request #1.                                        |
| 2026-11-30 | Reviewer conflicts include former team membership and any contribution, checked in the database.                   |
| 2026-11-30 | Nobody accepts their own contribution (a 2-person team makes the second person a maintainer).                      |
| 2026-11-30 | Hackathons: company accounts and admins organise; a company's event needs admin approval first.                    |
| 2026-11-30 | Hackathon ties: higher score on the first (most important) criterion, then the earlier submission.                 |
| 2026-11-30 | Public results show final rank and total; entrants see feedback without judge names.                               |
| 2026-11-30 | Merge pull request #1 into main once every CI check is green.                                                      |
| 2026-11-30 | Portfolio files: Supabase Storage, private bucket, PDF/PNG/JPG/WebP, 10 MB each, 20 per learner, no virus scan.    |
| 2026-11-30 | Reviews only from the client of an accepted request, after the job is marked finished; learner replies once.       |
| 2026-11-30 | Notifications in the app only (email needs a paid provider).                                                       |
| 2026-11-30 | Learners choose per field (job status, location, qualifications): everyone, or signed-in clients only.             |
| 2026-11-30 | Community is for adults only (listing, browsing, connecting, messaging). Minors keep teams and hackathons.         |
| 2026-11-30 | Community profiles are visible to signed-in members only, and only after the member switches them on.              |
| 2026-11-30 | Messaging needs an accepted connection request first.                                                              |
| 2026-11-30 | Community and Find talent both stay; profiles link between them.                                                   |
| 2026-11-30 | No payment provider has approved the business yet: build in test mode with a built-in provider.                    |
| 2026-11-30 | Premium: monthly $9 and yearly $90 (test mode, editable in settings).                                              |
| 2026-11-30 | AI Tutor Plus: mock model for now; 30/day and 300/month per member, $50 a month for the whole site.                |
| 2026-11-30 | Leads: no lead source with proof of permission, so no import; admins add listings by hand.                         |
| 2026-11-30 | Leads: 50 different leads a month per Premium member; removal requests hide a match at once, admins have 7 days.   |
| 2026-11-29 | AI tutor: provider-neutral adapter + mock.                                                                         |
| 2026-11-29 | Age: 13+ to sign up. Hiring, client role and public portfolio are 18+ only.                                        |
| 2026-11-29 | Theme handled with a small built-in script instead of the `next-themes` package (fewer dependencies, no flash).    |
| 2026-11-29 | Rate limiting stored in Postgres (no extra paid service such as Redis).                                            |
| 2026-11-29 | Site is marked `noindex` until launch.                                                                             |
| 2026-11-29 | Date of birth in its own private table `profile_private` (option A).                                               |
| 2026-11-29 | Usernames cannot be changed after onboarding (prevents impersonation; revisit later).                              |
| 2026-11-29 | Under-13 sign-ups: the auth account is deleted at once and no details are stored.                                  |
| 2026-11-29 | Admin pages return 404 (not 403) to non-admins so the area is not advertised.                                      |
| 2026-11-29 | Quiz answers: hidden until submission; after a fail only right/wrong per question; full answers after a pass.      |
| 2026-11-29 | Lesson slugs are unique site-wide; lessons live at `/learn/lesson/<slug>`.                                         |
| 2026-11-29 | Sample content is seed data (not a migration), so a future production database starts empty.                       |
| 2026-11-29 | Lesson catalogue is public (signed-out visitors can read published lessons); quizzes and progress need sign-in.    |
| 2026-11-29 | Courses section reuses the lesson/quiz/progress system: a tutorial is a course, a chapter is a module.             |
| 2026-11-29 | Tutorial pages are authored as Markdown files in the repo; the database is the source of truth after import.       |

## Mocked or unfinished

- Silver and Gold cannot be earned until Phase 5 switches verified projects on (by your decision).
- Projects are authored as files in `content/projects/` (no admin editor for projects yet; admins can still publish/unpublish with SQL).
- Chat messages cannot be edited or deleted yet (they are removed with the team or the account). No unread counts or notifications.
- GitHub links are links only (no GitHub App, no check that the repository exists or is public).
- Hackathons: no email or in-app notifications for announcements, approval or results yet. No file uploads (entries are links). Organisers cannot delete an event (cancel instead). Results cannot be withdrawn once published (by design: medals are permanent).
- Hackathon dates show in the viewer's time zone; signed-out visitors see UTC.
- Portfolio files are not virus-scanned (that needs a paid service). Only PDFs and images are accepted, checked by their bytes, and they download as attachments.
- An upload whose browser never confirms it can leave an unused file in storage (no cleanup job yet).
- Client and learner can message and video call on the site after acceptance (one-to-one only: no group calls, screen sharing or recording). Without a TURN relay a call fails on many networks (mobile data, many home routers); the screen then says so after 25 seconds. The code supports Cloudflare's relay (free up to 1,000 GB a month) but no key is set on Vercel yet (SETUP.md Part N). If a browser crashes without closing the page, its call stays "active" until either side starts a new call on that request. Hire messages cannot be edited or deleted yet. Projects and qualifications can be added and deleted but not edited or reordered yet.
- Client accounts cannot be switched to learner accounts (or back) yet.
- Messages cannot be edited, deleted one by one or reported individually yet (report the profile; ending a connection deletes the conversation). No typing indicators or read receipts.
- Profile pictures are not resized or cropped; they are shown as uploaded (up to 2 MB) inside a round frame.
- Payments are test mode only: no payment provider is connected. When one approves the business, it needs one `PaymentProvider` implementation (hosted checkout, cancel, and mapping its webhooks to the event names already handled) and its keys in Vercel.
- AI Tutor Plus answers come from a mock (fixed hint templates). A real model needs an AI provider (paid service) and `AI_PROVIDER`, `AI_MODEL`, `AI_API_KEY`. Usage is counted before the model runs, so a failed model call still counts as one message.
- No invoices, receipts, refunds, plan changes or "resume subscription" button yet (the database already handles a resume event).
- Certificates are web pages (no PDF download yet).
- Leads: no import (needs a source and written proof of permission first). Removal requests are matched by exact email or website; anything else an admin attaches by hand (the database supports it; the admin page does not have that picker yet). No email to the requester when a removal is done (needs an email provider).
- Lessons without a quiz award lesson XP but do not count as a streak day (SPEC: only quizzes and problems count).
- New courses made in the admin editor get no skill, so their XP counts toward the total but no skill level. Setting a course's skill in the UI is not built yet (the Import button and seeds set it for the built-in courses).
- Streak freezes are charged when the learner next passes something, not at midnight. The dashboard shows what will happen ("a freeze will cover it").
- Submit on Vercel needs `E2B_API_KEY` (SETUP.md Part H). Until it is set, Submit politely refuses; Run works.
- Not tested against the real E2B service from here (its site is blocked from the build container). The E2B code follows the installed SDK's types; the same runner is tested for real in Docker. First real check: submit once after adding the key.
- The E2B default template (`code-interpreter-v1`) is believed to include NumPy and Pandas, but its exact versions are E2B's. If a Pandas problem behaves differently from Run, we build a custom template with pinned versions.
- No admin editor for problems yet: problems are edited as files in `content/problems/` and loaded with the seed.
- Monaco and Pyodide load from the jsDelivr CDN. If that is blocked, the editor falls back to a plain text box, but Run cannot work.
- No Content-Security-Policy header yet (now that Monaco/Pyodide sources are known, it can be added next).
- Content editor gaps: renaming or reordering paths, courses and modules, moving lessons, and deleting content are not in the UI yet (only by SQL). Lessons cannot be deleted from the UI on purpose for now.
- Completing a lesson awards no XP yet (XP ledger arrives with gamification).
- C++ pages have no "Try it yourself" box (that needs compiling in the grading sandbox). Their examples show the real output instead, checked by `npm run content:check`. Python, Pandas and NumPy examples have Try it yourself.
- Examples that read files from Excel, or draw charts, cannot show their result in the browser box (Try it yourself shows text only); chart examples save a picture file and print a short check instead.
- Examples that need typed input are shown as "Example run" boxes and are compiled and run, but their typed sessions are not compared automatically.
- Course summaries changed in `course.json` only reach fresh databases; the update button does not change existing course rows.
- Password-reset and email-confirmation links are not covered by automated tests (they need an inbox). Test them by hand (below).
- Google sign-in is not covered by automated tests (needs real Google credentials). Test by hand after SETUP.md Part E.
- Not built yet: changing date of birth (column `dob_change_count` exists), changing username, changing account type, avatar upload, data export and account deletion (planned milestone 8).
- Supabase's built-in email sender is for testing only (few emails per hour). A real email provider is a paid service: decision needed before launch.
- Old `rate_limits` rows are cleaned only by calling `private.prune_rate_limits()`. Scheduled cleanup (pg_cron) is planned for Phase 1.
- Database tests ran locally against plain Postgres 16 with a stand-in for Supabase roles (the Supabase Docker images are blocked in the build container). The real check is the GitHub Actions database job on Supabase's Postgres 17.

## Open questions

The "unclear rules" from the planning message are still open (freezes, time zone limit, verified project meaning, leaderboard opt-in, certificates, hackathon ties, leads data, learner+client accounts). They must be answered before Phase 1 milestone 6 (gamification).

## Manual test steps: Data Science career track

1. Apply migration `career_track_skills` to the dev project, then sign in as an admin and click **Admin → Content → Update courses from content files**.
2. Open **Learning paths**. A **Career tracks** section appears at the top with a **Data Science** card listing its 7 courses. The four new paths also appear in **All learning paths**, and in **Courses** with their banners.
3. Click the card. The tree shows Python at the top, NumPy and SQL under it, Pandas under NumPy, and Statistics (with Machine learning under it) and Data visualization under Pandas. Python is marked **Next step**.
4. Finish one Python lesson (pass its quiz), go back to the tree: Python shows 1 lesson of progress and its connector line turns green.
5. Signed out, the tree shows lesson counts instead of progress and a "Sign in" link.
6. Open a Data visualization or Machine learning lesson: the charts show inside the page, framed, in light and dark mode.

## Manual test steps: surprise me

1. Open Problems and click **Surprise me**: a problem opens.
2. Choose level Easy, then click it again: the problem that opens is Easy. When signed in, it is one you have not solved (if any are left).

## Manual test steps: quick search, reading bar and scroll reveal

1. Press Ctrl+K (Cmd+K on a Mac), type "num" and press Enter: the NumPy course opens. The header search button does the same on a phone.
2. Open a long lesson and scroll: the bar under the header fills, and a back-to-top button appears.
3. Scroll the home page: sections fade up. With "reduce motion" on they are simply there.

## Manual test steps: success celebration

1. Open a published lesson and answer the quiz correctly: confetti falls once. A failed attempt shows none.
2. Open a problem and Submit a correct solution: confetti falls once. Run shows none.
3. Turn on "reduce motion" on your device and repeat: no confetti, and the result text still appears.

## Manual test steps: calls across the site

1. Open the live site in two browsers: a hiring account and a learner with an accepted hire request.
2. The hiring account opens the chat and clicks **Video call**; the learner accepts.
3. The hiring account clicks **Minimise call** (top left of the call screen). The call becomes a small window in the bottom-right corner and the page is usable.
4. Open **Hire portal** from the menu, then **Main site**, then a public page such as **Courses** or the home page. The small window stays, the timer keeps running and the learner still sees and hears you.
5. Click **Back to full screen** (the arrows button), then **Hang up**: both sides say "Call ended."
6. While the learner is on a public page (for example `/courses`), call them again: the incoming call card appears there too.
7. Sign out during a call: the call ends for both sides.

## Manual test steps: practice problems and explanations

1. Apply migration `problem_explanations` and run `supabase/seeds/problems.sql` on the dev project.
2. Open `/problems`: 155 problems. Filter by Easy, Medium and Hard, by topic (Python, NumPy, Pandas) and search "graph" or "window".
3. Open any problem while signed out: the **Explanation (locked)** tab says to sign in and pass the problem.
4. Sign in and submit a wrong answer: the tab stays locked.
5. Submit a correct answer (the solution is in the explanation file in `content/problems/<folder>/explanation.md`): after **Accepted**, the tab is called **Explanation** and shows the walkthrough with the full solution.
6. Open a different problem you have not solved: its explanation is still locked.

## Manual test steps: video calls through LiveKit

1. After merge and deploy, open the live site in two browsers (or a phone on mobile data and a computer on Wi-Fi): one hiring account and one learner with an accepted hire request.
2. Click **Video call**, accept on the other side. Within a few seconds both see each other's video and a running timer.
3. In the LiveKit dashboard → your project → **Sessions** (or Rooms), a room named `hire-call-…` with 2 participants appears during the call.
4. Hang up: both screens close and say "Call ended."; the room disappears from LiveKit shortly after.
5. Try mute, camera off, decline and no answer as in the steps for messages and video calls below.

## Manual test steps: Get hired

1. Sign up a new adult learner and tick **Let people who hire find me**. On the dashboard there is no "Want to be hired?" card.
2. Sign up a second adult learner without ticking it. The dashboard shows **Want to be hired?**; click **Get hired**. The page says Hidden. Click **Let hirers find me**: it now says Visible to hirers, with **See what hirers see**.
3. In another browser, as a hiring account, search Discover for each learner's username (including the "_"). Both appear.
4. As the second learner, click **Hide me from hirers**. Search again as the hirer: "Nobody matches these filters".
5. Sign up a learner with a date of birth under 18 and tick the box. **Get hired** says hiring is for adults only and has no switch; hirers never find them.
6. In Community, search for a username with "_": it is found.

## Manual test steps: Hire portal

1. As a learner (adult), switch on your portfolio in Settings → Portfolio with a headline.
2. In another browser, open Sign in and click **I want to hire**: the page changes look and says "Sign in to hire". Click **Create a hiring account**, sign up; on setup "To hire people" is already chosen.
3. After setup you land on **Discover talent** with three welcome steps. The learner's card is listed. Try the skill chips and the filters; a filter nobody matches shows "Nobody matches these filters".
4. **Hiring needs**: pick skills or a job status and save. Discover now shows "Matches for your hiring needs" first; **Show everyone** shows all.
5. Open the learner's card → send an invitation. The box now says you invited them.
6. As the learner, accept on Hire requests. As the hirer, **Invitations & chats** shows them under Talking now with Message and Video call, both working as in the steps below.
7. Sign out and sign in again as the hirer: you land straight in the portal. A learner who opens `/hire` sees "The Hire portal is for hiring accounts".

## Manual test steps: sign-in

Do these after the Supabase and Google settings (SETUP.md Parts D and E) are done.

1. In a private window, open the live site and click **Continue with Google**. Pick a Google account that is not a test user: you land on onboarding (new) or the dashboard.
2. Sign out, then sign in with Google again: straight to the dashboard.
3. Sign in with a wrong password: the message says the email or password is wrong and mentions Continue with Google.
4. Create an account with email and password: the page says to check your inbox; the email arrives; its link opens the live site (not localhost) and goes to onboarding.
5. Create another email account but do not click the link. Try to sign in: the page says to confirm first and shows **Send the confirmation link again**. Press it: a new email arrives.
6. Change your profile picture as an admin, then check Supabase → Table editor → `audit_log`: a `profile.avatar` row appears.

## Manual test steps: client and learner messages and video calls

Use two browsers (or one normal and one private window), each with a camera.

1. As a client, send a hire request; as the learner, accept it. On Hire requests both now see "Message" and "Video call".
2. Click Message: the conversation page opens. Send a message; it appears in the other window within a second or two, without reloading. The other side gets one notification.
3. With the learner on any page (for example the dashboard), the client clicks Video call. The browser asks for camera and microphone; allow them. The client sees "Ringing…"; the learner hears a soft ring and sees a card with Accept and Decline.
4. Accept: both see each other's video full screen and their own video small, with a running timer. Try Mute and camera off. Hang up: both screens close and say "Call ended."
5. Call again and press Decline: the caller sees "They declined the call." Call and do not answer: after 45 seconds the caller sees "No answer." and the learner "Missed call."
6. During a live call, close the caller's tab: within a few seconds the other side's call screen closes and says "Call ended."
7. During a live call, block the other person from their profile: the call ends on both sides.
8. Call, then on the learner's side deny camera access in the browser and press Accept: the caller sees "They could not join…", not "declined".
9. Mark the job finished: the conversation stays readable but says new messages and calls are off.
10. Sign in as a third person and open the conversation link: "Page not found".

## Manual test steps: pictures and longer courses

1. As an admin, open Admin → Content and press **Update courses from content files**. It reports how many pages were added and updated. Press it again: it says everything is up to date.
2. Open Courses. Python has 50 pages, Pandas 30, NumPy 25 and C++ 50 (after the C++ change is merged), each in chapters in the side bar.
3. Open a few pages in each course and check the examples: every Output box shows what the example prints. On Python, Pandas and NumPy pages, press **Try it yourself** on an example, run it, change it and run again.
4. On a C++ page, check the boxes: "C++ example" code, "Output", and on the input page "Example run (you type the input)". The compiling page shows an example marked as an error on purpose.
5. Take a page's check (quiz) and mark the page complete; the course progress goes up by one page.
6. If you had edited one of the old pages before updating, open it: your text is still there (edited pages are never replaced).
7. Open the home page and the sign-in page: the photos load. Open **Picture credits** in the footer: each photo and logo lists its author and licence.

## Manual test steps: design steps 1–2 (brand look and home page)

1. Open the home page. The logo is in the header and in the browser tab, the hero is light mint, and green particles flow in an S shape from bottom-left to top-right, with a few faint symbols ({ }, </>, Σ, ✓) among them.
2. Move the mouse through the particles: the flow parts around the pointer and closes behind it.
3. Under the hero, check the numbers match the real content (Admin → Content): courses, lessons and practice problems. A number that is 0 is left out.
4. Scroll on: How it works (4 steps), a real problem list with difficulty, the streak card marked Sample, the hiring section, Questions and the closing button.
5. Switch to dark mode (moon button): the page turns deep forest green and the particles glow brighter.
6. Turn on "reduce motion" in your device settings and reload: the particles are drawn once and do not move.
7. On a phone: the menu button (three lines) opens the links and the theme buttons, and closes after you tap a link.
8. Visit any other page (Courses, Problems, Dashboard): the new colours and fonts apply everywhere.

## Manual test steps: design step 3 (dashboard, menu, top bar)

1. Sign in. The top bar shows a small chip with a flame and your streak days, then "Lv" and your level. Clicking it opens the dashboard.
2. The dashboard opens with a big mint card: "Start your first lesson" (or "Continue where you left off" once you have started), the lesson name, the path progress bar and one green button.
3. The streak card shows the last seven days as circles (ticked for days in your streak, today in bold) and a small map of the last 35 days, darker green for days with more XP. Hover a square to see the date and XP.
4. Solve a problem or pass a quiz, then come back: today gets a tick, the chip's number goes up, and today's square turns green.
5. The side menu is grouped (Progress, Build, People, Account) with icons; the current page is highlighted in mint.
6. On a phone the menu is one "Menu: …" button that opens the full list and closes after you tap a link. Admins also see their admin links as buttons above it.

## Manual test steps: design step 4 (lessons and problems)

1. Open Courses → Python. A green bar runs across the top with the course names; the current course is mint.
2. The left menu lists chapters in bold; the page you are on is solid green with white text. A tick shows pages you finished.
3. Use the big "Next" and "Previous" buttons at the top and bottom of the page.
4. Signed in, the header shows "x/13 pages completed in this course" with a green bar.
5. On a Python example, press "Try it yourself": the example turns into an editor. Change it and press "Run code"; the result appears below (the first run loads Python, which takes a few seconds). "Reset" brings the example back. No XP is given for this.
6. Open Problems. Search for "revenue", then filter by level, topic and (signed in) status; "Clear filters" resets. The "Solved" card shows your count per level.
7. Open a problem: examples show as "Example 1 / Input / Output". Run and Submit work as before.

## Manual test steps: design step 5 (community, profiles, course cards)

1. Open Courses: each course card has its own green cover picture, its page count and "Free". Reload: the pictures stay the same.
2. Open Learning paths: each path has a wide cover at the top.
3. Signed in, open Community: each person card has a thin green banner with the picture overlapping it, a "Level n" pill and rounded skill chips.
4. Open your own profile (Community → your name, or /people/your-username): a large banner, your picture overlapping it, and big stat numbers.
5. As a client, open Find talent: result cards have a banner strip. Open a hiring portfolio (/u/username): the same banner header.

## Manual test steps: design step 6 (Premium, leads, admin)

1. Open Premium: a green cover picture sits next to the title; the yearly plan has a green border, "Best value" and a shadow; prices are large.
2. Signed in with Premium: the "You have Premium" box is mint with a "Manage billing" button.
3. Open Business leads: the filter panel is mint; the monthly usage line is unchanged.
4. As an admin, open Users and roles, Content, Game settings, Moderation, Leads (admin) and Certificates (admin): bold titles, rounded cards, nothing cut off on a phone.

## Manual test steps: business leads (Phase 6)

You need an admin account, a Premium member (buy Premium in test mode first) and a free member.

1. Free member: **Business leads** says it is part of Premium.
2. Premium member: **Business leads** shows the three Sample leads, "0 of 50 leads opened this month". **Open contact details** on one shows its email and the source; the counter becomes 1. Opening it again keeps 1.
3. Admin: **Leads (admin)** → **Add a lead** (all permission fields are required) → **Save lead for review** → **Approve**. The Premium member can now find it. The access log at the bottom shows who opened what.
4. In a private window (signed out): footer → **Remove a business listing** → enter the lead's email → **Ask for removal**. The Premium member's list no longer shows that lead.
5. Admin: the request appears under **Removal requests** with its due date → **Remove listing** (or **Reject and restore**).

## Manual test steps: course banners

1. Open **Courses**: each of the four cards shows its banner (Python, NumPy, Pandas, C++), with the name and page count under it. Hover a card: the picture zooms in slightly.
2. Open **Learning paths**: the same four banners show on the path cards.
3. Switch to dark mode and to a phone-sized window: the banners still fit their cards with nothing cut off.
4. Open **Picture credits** (page footer): the **Course banners** section is there.

## Manual test steps: Premium (test mode)

First add `PAYMENT_WEBHOOK_SECRET` (any random text of 16+ characters) in Vercel → Settings → Environment Variables, then redeploy (SETUP.md Part M).

1. As a free member open a lesson: the tutor box says "See Premium". **Certificates** lists finished work with "Get Premium to claim".
2. **Premium** → **Choose monthly** → **Decline payment (test)**. Billing says the payment was declined; you are still Free.
3. **Premium** → **Choose yearly** → **Pay with test card**. Billing says "Premium is on" with a renewal date.
4. Open a lesson → **Get a hint** twice → **Show full walkthrough** opens. Billing shows the usage count.
5. **Certificates** → **Claim certificate** for a finished course or verified project. Open its **Public verification page** in a private window: "Valid certificate".
6. Billing → **Cancel subscription**: "Cancelled. Premium ends on …" and Premium still works until then.
7. As admin: **Certificates (admin)** → enter the code and a reason → the public page now says "Revoked". **Game settings** has the Premium prices and AI limits.

## Manual test steps: community, pictures and messages

You need two adult learners (A and B) and one learner aged 13–17 (K).

1. A: **Profile** → upload a picture (PNG, JPG or WebP). It shows on the dashboard and in the side menu. In **Community** on the same page tick **Show me in Community**, add a headline, tick **open to collaborate** → save.
2. B: **Community** → filter by a skill A has, or tick **Open to collaborate**. A's card shows the picture, level and skills. Open it: the full profile with stats, skills and verified work.
3. B: write a note → **Send connection request**. A: the bell shows it → **Messages** → **Accept**. The conversation opens.
4. B: open the conversation and send a message. It appears on A's screen without reloading.
5. Someone else opening the conversation's address gets "Page not found". If A switches Community off, strangers can no longer find or open A's profile, but B (connected) still sees A's picture.
6. K: **Community** says it is for members aged 18 and over; adult profiles show "Page not found".
7. Block B from A's side: messaging stops and B cannot open A's profile. Unblock in **Privacy and time zone**.

## Manual test steps: portfolios and hiring (Phase 4)

You need three accounts: a learner L (adult), a second learner P, and a client C (choose "To hire people" when setting up; adults only). Make yourself admin (SETUP.md Part F).

1. L: **Portfolio** → tick **Show my portfolio to clients**, add a headline, set **Current status** to "Looking for work" → **Save portfolio**. Save a contact email. Add a project and attach a PDF; add a qualification. Try renaming a text file to `.pdf` and attaching it: it is refused.
2. P: **Portfolio** → fill a headline but leave it switched off → **Save portfolio**.
3. C: **Find talent** → L appears; P does not, whatever you search. Open `/u/<P's username>`: "Page not found". Signed out, L's page shows, but not the job status or qualifications if L chose "Signed-in clients only".
4. C: on L's page → **Send hire request**. **Hire requests** shows it waiting, with no contact details.
5. L: the bell shows 1 → **Hire requests** → **Accept and share contact details**.
6. C: **Hire requests** now shows L's email. Another client never sees it. If L blocks C, it disappears again.
7. C or L: **Mark job finished**. C: choose 5 stars, write a comment → **Post review**. L's page shows "5.0 out of 5 (1 review)". L can reply once.
8. P: on L's page → **Report profile**. You (admin): the bell shows a new report → **Moderation** → **Hide portfolio**. L's page is now "Page not found" for others, and L sees why in Portfolio settings. **Show portfolio again** undoes it.

## Manual test steps: hackathons (Phase 3)

You need four accounts: a company (C), an admin (you), a judge (J) and a learner (L). In **Admin → Users and roles** give J the **Judge** role. C must be a company account (choose it at sign-up; adults only).

1. C: **Organise** → **New hackathon** → fill the title, brief and dates → **Create draft**. It says it was sent to an admin. Add a rubric (e.g. Insight ×3, Code ×1) → **Save rubric**. Add J by username → **Add judge**. Post an announcement.
2. L: open `/hackathons`. C's event is not listed yet (and its address shows "Page not found").
3. You (admin): **Organise** → "Waiting for your approval" → open it → **Approve and publish**.
4. L: **Hackathons** → open the event → **Register** (Just me) → paste a GitHub repository → **Submit entry**. Change the description and update it: still allowed.
5. To skip waiting, set the deadline to a past time in C's **Details and dates** form (registration closes must stay before the deadline). L can no longer update the entry; registering is refused.
6. J: **Judging** → the event → the entry → pick a score for each criterion, write feedback → **Save scores**. L, C's other staff and any learner who is not J get "Page not found" at the judging address, and can't see scores.
7. C: the event shows "1 / 1" judges done and the private standing → **Publish results and award medals**.
8. L: the event page shows the results table with **Gold** and the judge's feedback (no judge name). The dashboard shows **Hackathon medals**. Try the same with a team: both members log a contribution "For" the hackathon on the team page and accept each other's → after results the team gets **300 team XP** once.

## Manual test steps: projects, teams and reviews (Phase 2)

You need three accounts: two learners (A and B) and a mentor (M). Make M a mentor in **Admin → Users and roles**.

1. A: **Teams** → create a team. Open **Members**, invite B by username.
2. B: **Teams** → **Accept**. The team page opens.
3. A: **Members** → **Make maintainer** for B (so each can accept the other's work).
4. Both: open **Chat**. B sends a message; it appears on A's screen without reloading.
5. Both: **Projects and contributions** → log a contribution on "Team: city weather report". A accepts B's and B accepts A's. (Neither can accept their own.) Link a GitHub repository.
6. A: **Projects** → "Team: city weather report" → paste the repository link → **Submit for review**.
7. M: **Review** → open the submission → score each part → **Save review**. (If A is also made a mentor, A's queue stays empty: nobody reviews their own team.)
8. A and B: Dashboard → Recent XP shows **Real-world project +400** once each. The team page shows **Team XP 500**. The project shows **Verified for you** and cannot be submitted again.
9. Try the solo project "Clean and summarise a sales file": submit, have M score a part 0 → it fails even if the total is high; resubmit and pass → +200 XP.

## Manual test steps: XP, streaks, dashboard and leaderboard (milestones 6–7)

1. Sign in and open **Dashboard**: Level 1, 0 XP, "No XP yet", streak "Pass a quiz or solve a new problem to start a streak", Bronze/Silver/Gold locked.
2. Open a course page (for example NumPy), pass its quiz: the result says **+20 XP**. Click **Mark as complete**.
3. Back on the Dashboard: 30 XP, streak **1 day** ("Today counts"), NumPy skill shows 30 XP, Recent XP lists "Quiz passed" and "Lesson completed".
4. Pass the same quiz again: no "+20 XP" and the total stays the same.
5. Open **Leaderboard**: a box says you are hidden. Go to **Privacy and time zone**, tick "Show me on the leaderboard", save, and open Leaderboard again: you are listed with "You" (This week and All time).
6. As admin, open **Game settings**: change "XP for passing a quiz" to 25 and save; the audit log (Users and roles page) shows the change. Change it back to 20.
7. Come back tomorrow and pass a new quiz: streak 2. (Freezes appear after 7 days in a row.)

## Manual test steps: problems, Run and Submit (milestones 4–5)

1. Open `/problems` on the preview site: the problems, each marked **Sample**, with Easy/Medium/Hard.
2. Open **Sum of even numbers** while signed out. The editor shows starter code and the button says **Sign in to submit**.
3. Click **Run**. The first time, "Loading Python in your browser…" appears for a few seconds. The examples show **Wrong answer** (the starter returns 0).
4. Change the code to `return sum(n for n in numbers if n % 2 == 0)` and click **Run**: all examples **Passed**. Press Ctrl+Enter (Cmd+Enter on Mac): it runs again.
5. Replace the body with `while True: pass` and click **Run**. Click **Stop**: it stops at once. Run again and wait: after 10 seconds it says the code ran too long.
6. Sign in, open the problem again (your draft is still there) and click **Submit**.
   - Without the E2B key: a message says grading is not set up. This is expected until Part H is done.
   - With the key: **Accepted**, "Every test passed, including the hidden ones". Hidden tests show only numbers and Passed.
7. Submit `return sum(numbers)`: **Wrong answer**. Hidden tests show which failed, but not their inputs.
8. Open the **Submissions** tab: both attempts with code and results. Open `/problems`: **Solved** tick.
9. Submit 11 times within a minute: the 11th is refused with "You are submitting very quickly".
10. Try a Pandas problem (Revenue by city): Run loads Pandas the first time (slower), then works.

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
