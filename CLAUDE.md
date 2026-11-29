# CLAUDE.md

Skilio: a platform to learn technical skills, practise, team up, compete and get hired.
Read first: [docs/SPEC.md](docs/SPEC.md) (requirements), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) (schema, access, grading), [docs/ROADMAP.md](docs/ROADMAP.md) (phases), [docs/PROGRESS.md](docs/PROGRESS.md) (status).

## Commands (set up in Phase 0)
- `npm run dev`: start the app
- `npm run lint` / `npm run typecheck` / `npm run test` / `npm run build`
- `npm run test:e2e -- --trace off`: Playwright
- `npx supabase start` / `npx supabase db reset` / `npx supabase test db`: local DB, migrations, pgTAP

## Conventions
- TypeScript strict. Validate every input with Zod. Server-only code lives in `src/server/**` and imports `server-only`.
- Schema changes only through new files in `supabase/migrations/`. Never edit an applied migration.
- Product name only in `src/config/site.ts`. Game values only in the `game_settings` table.
- Payments, grading and AI sit behind the `PaymentProvider`, `Grader` and `AiProvider` interfaces.
- Every feature ships with tests. Accessible UI with light/dark mode and loading, empty and error states. Label sample data "Sample".
- One phase at a time: plan, get approval, build in small commits, update docs/PROGRESS.md.

## Security rules (never break)
1. RLS on every table, with tests proving users can't read or change other users' private data.
2. Only trusted server code writes XP, medals, scores, roles, certificates and subscription status.
3. XP goes in the append-only `xp_ledger` with a unique idempotency key. Totals are rebuildable.
4. Browser Run awards nothing. Submit is graded in an isolated sandbox (time/memory/output limits, no network, no secrets).
5. Hidden tests, answer keys and reference solutions never reach the browser. Pass/fail is decided on our server. Sandbox output is untrusted.
6. Secrets on the server only. Never commit them. Keep `.env.example` current with empty values.
7. Rate-limit sensitive actions. Sanitize user content.
8. Verify payment webhooks. Make them idempotent. Check premium on the server.
9. AI tutor: server-side, model from env, per-user limits and a monthly cap, hints first, off for hackathon/ranked tasks, no hidden tests or other users' data.
10. Private by default. Users can export and delete their data. Users under 18 never appear in hiring features.
11. Never weaken or delete a test to make it pass. Ask before adding paid services, deleting data or touching production.
