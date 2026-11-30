# CLAUDE.md

Skilio: a platform to learn technical skills, practise, team up, compete and get hired.
Read first: [docs/SPEC.md](docs/SPEC.md) (requirements), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) (schema, access, grading), [docs/ROADMAP.md](docs/ROADMAP.md) (phases), [docs/PROGRESS.md](docs/PROGRESS.md) (status).

Setup steps for Supabase and Vercel: [docs/SETUP.md](docs/SETUP.md).

## Commands

- `npm run dev`: start the app (needs `.env.local`, copy from `.env.example`)
- `npm run check`: format check + lint + type check + unit tests + build (run before every commit)
- `npm run format` / `npm run lint` / `npm run typecheck` / `npm run test` / `npm run build`
- `npm run test:e2e -- --trace off`: Playwright (desktop + mobile, includes axe accessibility checks; run `npm run build` first)
- `npm run db:start` / `npm run db:reset` / `npm run db:test` / `npm run db:lint`: local Supabase (needs Docker), migrations, pgTAP tests
- `npm run test:grader`: runs real Python through the grading runner (correct/wrong code, attacks). Locally it uses `unshare -rn` (no network); CI uses `GRADER_TEST_BACKEND=docker` after `npm run grader:image`.
- `npm run content:build`: regenerates seeds and bundled files from `content/` and `grader/` (tests fail if you forget).
- `npm run test:integration`: RLS tests through the real Supabase API (needs `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`; refuses non-local URLs). `E2E_AUTH=1 npm run test:e2e` adds the auth flows.

## Conventions

- **Next.js 16 differs from older versions** (e.g. `middleware` is now `proxy.ts`, error pages get `retry`). Read the bundled guide in `node_modules/next/dist/docs/` before writing Next.js code (see AGENTS.md).
- Supabase CLI config is `supabase/config.jsonc`. Supabase keys use the new names: publishable key (browser) and secret key (server only).
- Supabase clients: browser `src/lib/supabase/client.ts`; user-scoped server `src/server/supabase/server.ts`; RLS-bypassing `src/server/supabase/admin.ts` (trusted writes only).
- Every new table: enable RLS in the same migration and add pgTAP tests in `supabase/tests/database/`. Append-only tables use the `private.reject_modification()` trigger.
- Auth: check the session in every page and server action with `src/server/auth.ts` (`requireUser`, `requireOnboardedUser`, `requireAdmin`); `src/proxy.ts` only does optimistic redirects. Sensitive writes go through `service_role`-only SQL functions.
- UI: shadcn/ui-style components in `src/components/ui`; shared loading/empty/error states in `src/components/states`. Colours only through tokens in `src/app/globals.css`.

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
