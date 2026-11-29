# Skilio — Progress

## Current status

**Phase 0 (Foundation):** code complete. Waiting on: CI run green on GitHub and a Vercel preview loading (needs the product owner to create the Supabase and Vercel projects; see [SETUP.md](./SETUP.md)).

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

## Mocked or unfinished

- No sign-in, content or game features yet (Phase 1).
- Migrations are not yet applied to the hosted Supabase project automatically. A deploy workflow is planned for Phase 1.
- Session refresh (`src/proxy.ts`) is added with sign-in in Phase 1.
- Content-Security-Policy header is deferred to Phase 1 (it must allow Monaco and Pyodide).
- Old `rate_limits` rows are cleaned only by calling `private.prune_rate_limits()`. Scheduled cleanup (pg_cron) is planned for Phase 1.
- Database tests ran locally against plain Postgres 16 with a stand-in for Supabase roles (the Supabase Docker images are blocked in the build container). The real check is the GitHub Actions database job on Supabase's Postgres 17.

## Open questions

The "unclear rules" from the planning message are still open (freezes, time zone limit, verified project meaning, leaderboard opt-in, certificates, hackathon ties, leads data, learner+client accounts). They must be answered before Phase 1 milestone 6 (gamification).

## Manual test steps (Phase 0)

See [SETUP.md](./SETUP.md) Part C.
