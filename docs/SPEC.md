# Skilio — Product Specification

Status: draft v1 (2026-11-29). Owner: product owner. Maintainer: lead engineer.
The product name lives in one place only: `src/config/site.ts` (`siteConfig.name`). Never hard-code it elsewhere.

## 1. Purpose

A web platform where people learn data science and other in-demand technical skills, solve problems and projects, work in teams, join hackathons, build verified portfolios and get hired by clients.

## 2. Roles

| Role              | How obtained                                                       | Notes                                                                   |
| ----------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| Visitor           | Not signed in                                                      | Sees public pages, catalog, public portfolios, certificate verify page. |
| Learner (free)    | Public sign-up                                                     | Default role.                                                           |
| Learner (premium) | Active subscription (server-verified)                              | Unlocks Phase 5–6 features.                                             |
| Client            | Public sign-up with "I want to hire" choice, 18+ only              | Can search portfolios and send hire requests.                           |
| Mentor / Judge    | Granted by an admin only                                           | Reviews projects, judges hackathons.                                    |
| Admin             | Granted by an admin only (first admin by a one-time server script) | Content, users, moderation, settings.                                   |

Rule: public sign-up must never grant mentor, judge or admin. Roles are stored in a table that only trusted server code can write.

## 3. Decisions made (2026-11-29)

| Topic                  | Decision                                                                                                                                                                                                                                           |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Payment provider       | Decide later. Build a `PaymentProvider` interface plus a mock provider. Pick a real one before Phase 5.                                                                                                                                            |
| Server grading sandbox | **E2B** hosted sandboxes (one micro-VM per submission, internet off) behind a `Grader` interface. A locked-down Docker backend runs the same code in CI. (Earlier plan: self-hosted Piston; changed on 2026-11-29 at the product owner's request.) |
| AI tutor provider      | Provider-neutral `AiProvider` adapter plus a mock. Model name in an environment variable. Choose the provider in Phase 5.                                                                                                                          |
| Minimum age            | 13+ to sign up. Portfolio listing in client search, receiving hire requests and the client role require 18+.                                                                                                                                       |

## 4. Age rules

- Date of birth is collected at sign-up (also after Google sign-in, before onboarding ends) and stored in a private table.
- Under 13: sign-up refused. The date of birth is not stored.
- 13–17 ("minor"): can learn, practise, join teams and hackathons. Cannot be a client. Cannot appear in client search. Cannot receive hire requests. Their public portfolio is off and cannot be turned on.
- 18+: full access.
- Date of birth can be changed once by the user. After that only an admin can change it, and every change is logged in the audit log.

## 5. Features in build order

### Phase 1 — Learn and practice (MVP)

- Sign-up and sign-in with email (with verification) and Google.
- Profiles: username, display name, avatar, bio, time zone, visibility settings. Private by default.
- Learning paths: Python, then NumPy, then Pandas. Structure: path > course > module > lesson.
- Lessons: Markdown content (sanitized), code examples.
- Quizzes: multiple choice and short answer. Answer keys stay on the server. Passing scores are graded by the server.
- Code editor: Monaco. **Run** executes in the browser with Pyodide in a Web Worker and awards nothing. **Submit** is graded on the server.
- Problems: easy, medium and hard, with sample tests (visible) and hidden tests (server only).
- Dashboard: XP, points, level, streak, freezes, skill levels, recent activity, next lesson.
- Leaderboard: weekly and all-time. Users are shown only if they opt in (private by default). Others are hidden.
- Admin content manager: create, edit, publish and unpublish paths, courses, modules, lessons, quizzes, problems and tests. Edit game settings.

### Phase 2 — Projects and teams

- Guided projects (step-by-step) and real-world projects (open brief).
- Human review by mentors using a rubric. A passed review makes the project "verified".
- Teams: create, invite (by username or link), accept or decline, team roles (owner, maintainer, member), leave, remove.
- Task board (to do, doing, done) with assignees.
- Team chat (Supabase Realtime). Chat messages earn nothing.
- GitHub repository links per team project (link only in v1, no GitHub App).
- Contribution history: members log contributions, the team owner or maintainer accepts them. Accepted contributions count toward team XP rules.

### Phase 3 — Hackathons

- Admin creates a hackathon: schedule (registration open/close, start, submission deadline, judging end, results), rules, rubric, team size limits.
- Registration (individual or team), team entries.
- Deadlines enforced by the server using server time (never client time).
- Judges are assigned by an admin. Scoring uses the rubric.
- Conflict-of-interest rule: a judge cannot score an entry if they are or were a member of that team, share a current team with any of its members, mentored one of its members' projects in that event, or declared a conflict. The server checks this on every score write.
- Results published by an admin after judging ends. 1st, 2nd and 3rd place get Gold, Silver and Bronze event medals.

### Phase 4 — Portfolios and hiring

- Opt-in public portfolio (18+ only) at `/u/[username]`.
- Verified work (mentor-reviewed projects, hackathon results, certificates) is shown in a separate section from practice work.
- Client search by skill and skill level. Only opted-in adult portfolios are shown.
- Hire requests: client sends a request with a description. The learner accepts or declines.
- Contact details (email, phone) are never shown until the learner accepts that specific request. Then they go only to that client.
- Report and block: either side can report or block. Blocked users cannot send requests or messages.
- No payments between clients and learners on the platform.

### Phase 5 — Premium

- Subscriptions through the `PaymentProvider` interface. Webhook signatures are verified. Repeated events are handled safely (idempotent).
- Premium access is checked on the server for every premium feature.
- AI Tutor Plus: server-side calls, per-user usage limits, a monthly spending cap. Hints first, full answer only after hints. Disabled for hackathon and ranked tasks. Never receives hidden tests, reference solutions or other users' data.
- Verifiable certificates: unique code, public verify page `/verify/[code]`, admin revoke (verify page then shows "revoked").

### Phase 6 — Business leads (premium)

- Listings reviewed by an admin. Each listing records: source, permission (lawful) basis, date checked, expiry date.
- Search and filters. Per-user view limits. Access log of every view.
- Public removal request form (no login needed). Admin processes requests within a set time.
- No scraping of websites. No import of personal contact data without a recorded lawful basis. Expired listings are hidden automatically.

## 6. Game rules

All values are stored in the `game_settings` table and read by server code. The numbers below are the starting values.

### 6.1 XP (awarded once per item per user)

| Event                                          | XP            |
| ---------------------------------------------- | ------------- |
| Lesson completed                               | 10            |
| Quiz passed                                    | 20            |
| Problem solved — easy / medium / hard          | 30 / 60 / 120 |
| Guided project completed (reviewed)            | 200           |
| Real-world problem/project reviewed and passed | 400           |
| Every 7th streak day (7, 14, 21 …)             | 20            |

- Every award is a row in the append-only `xp_ledger` with a unique idempotency key. All totals can be rebuilt from the ledger.
- Points = floor(total XP / 10).
- Points needed to reach level L = 5 × L × (L − 1). Level 1 = 0 points, level 2 = 10, level 3 = 30, level 5 = 100, level 12 = 660, level 25 = 3000.
- A user's level = the largest L where 5 × L × (L − 1) ≤ points.

### 6.2 Medals (per user)

| Medal  | Requirement                      |
| ------ | -------------------------------- |
| Bronze | Level 5                          |
| Silver | Level 12 and 1 verified project  |
| Gold   | Level 25 and 3 verified projects |

### 6.3 Streaks

- A day counts once the user passes a quiz or solves a problem for the first time on that day, using the user's saved time zone.
- Time zone changes are limited: at most one change every 30 days (configurable). A change never creates a local date earlier than or equal to a day already counted.
- Freezes: earn 1 freeze for every 7 streak days. Hold at most 2. A freeze is applied automatically to a single missed day so the streak continues.

### 6.4 Skills

- Each activity has skill tags and exactly one primary skill. The primary skill receives the activity's XP (in addition to the user's total).
- Skill levels use the same formula: skill points = floor(skill XP / 10), same level curve.

### 6.5 Teams

| Event                      | Team XP |
| -------------------------- | ------- |
| Completed team project     | 500     |
| Valid hackathon submission | 300     |

- Team XP needs accepted contributions from at least 2 members on that item.
- Team tiers by total team XP: Bronze 1,000; Silver 5,000; Gold 15,000.
- Hackathon places 1st/2nd/3rd get Gold/Silver/Bronze event medals.
- Chat messages earn nothing.

## 7. Stack

Next.js (App Router), TypeScript (strict), Tailwind CSS, shadcn/ui, Supabase (Postgres, Auth, Storage, Realtime), Zod, Monaco editor, Pyodide in a Web Worker, E2B sandboxes for server grading, Vitest, Playwright, GitHub Actions, Vercel. Use current stable versions. Check the official docs at setup time instead of relying on memory.

## 8. Security rules (never break these)

1. Row Level Security on every table. Automated tests prove users cannot read or change other users' private data.
2. Only trusted server code writes XP, medals, scores, roles, certificates and subscription status.
3. XP goes into an append-only ledger with a unique idempotency key. Totals are rebuildable from it.
4. Run in the browser awards nothing. Submit is graded in an isolated sandbox with time, memory and output limits, no network and no app secrets.
5. Hidden tests and reference solutions never reach the browser. Sandbox output is treated as untrusted. User code cannot fake a pass or read the answers.
6. Secret keys stay on the server only. Never commit them. `.env.example` lists every variable with empty values.
7. Validate all input (Zod), rate-limit sensitive actions, sanitize user content.
8. Verify payment webhook signatures. Handle repeated events safely. Check premium access on the server.
9. AI tutor: server-side calls, model name in an environment variable, per-user usage limits, monthly spending cap, hints before full answers, disabled for hackathon and ranked tasks, never receives hidden tests or other users' data.
10. Private by default. Users can export and delete their data.
11. The payment provider sits behind one interface so it can be replaced.

## 9. Design

- Clean, modern, mobile-first. Light and dark mode.
- Accessible: full keyboard use, visible focus, labels on every input, WCAG 2.2 AA contrast.
- Every data view has loading, empty and error states.
- Never show invented user counts, testimonials or leads as real. Sample data is clearly labelled "Sample".

## 10. Working rules

- One phase at a time. Plan first, wait for approval.
- Small changes. Database changes only through migrations in `supabase/migrations`.
- Tests with each feature. Run lint, type check, tests and build and show the results.
- Never weaken or delete a test to make it pass. Say clearly what is unfinished or mocked.
- Ask before adding a paid service, deleting data or touching production.
- After each phase update `docs/PROGRESS.md` and give manual test steps.
