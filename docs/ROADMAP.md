# Skilio — Roadmap

Each phase starts with a written plan that the product owner approves. Each phase ends with lint, type check, tests and build all passing, an updated [PROGRESS.md](./PROGRESS.md) and manual test steps.

## Phase 0 — Foundation (no product features)

- Next.js + TypeScript strict + Tailwind + shadcn/ui scaffold, `src/config/site.ts`.
- Supabase local setup, first migration (extensions, `audit_log`, `rate_limits`), RLS-on check.
- Vitest, Playwright, ESLint, Prettier, GitHub Actions CI, `.env.example`, secret scanning.
- Light/dark theme, base layout, accessible components, loading/empty/error patterns.

**Acceptance:** CI is green on a fresh clone. `.env.example` has every variable with empty values. A CI step fails if any table lacks RLS. No secrets in the repo.

## Phase 1 — Learn and practice (MVP)

Built in small milestones, each merged separately:

1. **Auth and profiles:** email (verified) + Google, onboarding (13+ check, username, time zone, learner/client with 18+ check), profile and privacy settings, roles table.
2. **Content model and admin manager:** paths/courses/modules/lessons, quizzes, problems, sample and hidden tests, skill tags, publish workflow, labelled sample content (Python → NumPy → Pandas).
3. **Lessons and quizzes:** sanitized Markdown rendering, server-graded quizzes.
4. **Editor and Run:** Monaco + Pyodide Web Worker with timeouts, sample tests only.
5. **Submit and grading:** `Grader` interface, `E2BGrader`, `DockerGrader` (CI), harness with nonce, server-side comparison, rate limits. **Built 2026-11-29** together with milestone 4 (problem pages, Monaco, Pyodide Run).
6. **Gamification:** `game_settings`, `xp_ledger`, levels, skill levels, medals, streaks with freezes and time zone limit, rebuild function.
7. **Dashboard and leaderboard:** opt-in leaderboard, dashboard widgets.
8. **Account data:** export (JSON) and delete.

**Acceptance:**

- A new user can sign up (email or Google), finish onboarding, complete a lesson, pass a quiz, Run code in the browser and Submit a solution that is graded on the server.
- Under-13 sign-up is refused. Under-18 cannot choose client.
- XP values match `game_settings`. Repeating an action never gives XP twice (tested). `rebuild_user_stats` gives the same totals as incremental updates (tested).
- Level, medal and streak rules match SPEC §6 (unit tests cover boundaries: level 5/12/25, 7th day, freeze cap 2, missed day, time zone change limit).
- RLS tests prove: user B cannot read user A's submissions, attempts, ledger, DOB or private profile fields; no user can read hidden tests, answer keys or reference solutions; no user can write XP, stats, medals or roles.
- Tests prove that a submission printing fake "pass" output, reading files or calling the network does not pass.
- Run in the browser never creates server records or XP.
- Admin can create, publish and unpublish content and edit game settings. Non-admins get 403.
- Pages work by keyboard, in light and dark mode, on mobile width, with loading/empty/error states.

## Phase 2 — Projects and teams (built 2026-11-30)

**Acceptance:** guided and real-world projects can be submitted and reviewed by a mentor with a rubric; a passed review marks the project verified and awards XP once; teams with invites and roles work; task board and Realtime chat work for members only (RLS tested); GitHub links are validated URLs; contributions can be accepted by owner/maintainer; team XP is awarded only when ≥2 members have accepted contributions; team tiers computed from team XP; chat earns nothing.

## Phase 3 — Hackathons (built 2026-11-30)

Built with company organisers and admin approval, announcements, tie-break by the first criterion then submission time, and team contributions that can target a hackathon.

**Acceptance:** admin can schedule events; registration and submission are refused by the server outside their windows (tested with fixed clocks); judges can score only assigned entries without a conflict (tested); results can be published only after judging ends; top 3 receive event medals once; valid submissions earn team XP once.

## Phase 4 — Portfolios and hiring (built 2026-11-30)

Built with job status, qualifications, portfolio files (private storage), client reviews with 1–5 stars, in-app notifications and an admin moderation queue.

**Acceptance:** portfolios are off by default and only adults can enable them; verified work is shown separately from practice; client search shows only opted-in adults; email/phone are never returned by any API until the learner accepts that request (tested); block stops requests both ways; reports reach the admin queue; no payment features between users.

## Phase 5 — Premium (built 2026-11-30, test mode)

Built with a built-in test payment provider (no provider has approved the business yet) and a mock AI model behind the `PaymentProvider` and `AiProvider` interfaces.

Needs a decision first: payment provider and AI provider (both paid services).
**Acceptance:** subscriptions via `PaymentProvider`; webhook signature checked; replaying a webhook changes nothing (tested); premium checks happen on the server; AI tutor gives hints before full answers, is blocked on hackathon/ranked tasks, respects per-user limits and the monthly cap (tested with the mock provider), and its prompts never contain hidden tests or other users' data (tested); certificates have a public verify page and can be revoked.

## Phase 6 — Business leads (premium) (built 2026-11-30, without import)

Built without an import: no lead source with proof of permission yet. Admins add listings by hand with their source and lawful basis.

Needs a legal review of the data rules before building.
**Acceptance:** only admin-approved listings with source, permission basis, checked date and expiry are visible; expired ones are hidden; view limits enforced on the server; every view is logged; the public removal form works without login and is rate-limited; no scraping or bulk import code exists.

## Design phase — brand look (built 2026-12-01)

- Steps 1–6: logo, white and light-green theme, fonts; home page with the "path of growth" particle field and real counts; dashboard, grouped menu and streak/level chip; W3Schools-style lessons with "Try it yourself"; LeetCode-style problem list and pages; generated course covers and profile banners; Premium, leads and admin polish. No database changes.

## Content phase — pictures and longer courses (built 2026-12-02)

- Licensed photos and course logos with a credits page.
- Long courses: Python 50 pages, Pandas 30, NumPy 25, C++ 50, every example checked by `npm run content:check` (Python run, C++ compiled and run).
- Safe course updates from content files: new pages are added, unedited pages are updated, edited pages are kept. No database changes.
