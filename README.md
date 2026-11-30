# Skilio

A platform where people learn in-demand technical skills, solve problems and projects, work in teams, join hackathons, build verified portfolios and get hired.

> Status: early development (Phase 0 foundation). Not open to users.

## Docs

- [docs/SPEC.md](docs/SPEC.md): product requirements
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): pages, schema, access rules, grading
- [docs/ROADMAP.md](docs/ROADMAP.md): phases and acceptance criteria
- [docs/PROGRESS.md](docs/PROGRESS.md): what is done
- [docs/SETUP.md](docs/SETUP.md): create the Supabase and Vercel projects

## Quick start (developers)

Requires Node.js 22+ and, for the local database, Docker.

```bash
npm ci
cp .env.example .env.local   # then fill in values (see docs/SETUP.md)
npm run dev
```

Checks: `npm run check` (format, lint, types, unit tests, build), `npm run test:e2e`, `npm run db:start && npm run db:test`.
