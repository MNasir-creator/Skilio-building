# Skilio front end

These are the front-end files of Skilio, from the latest `main` branch.
Folders keep the same layout as the real project, so changed files can be
copied straight back.

## Where things are

- `src/app/` — every page and layout (one folder per web address, e.g. `src/app/courses/page.tsx` is /courses)
- `src/components/` — the building blocks used on pages (buttons, cards, call screen, menus…)
- `src/components/ui/` — basic UI pieces (button, input, dialog…)
- `src/app/globals.css` — colours, fonts and theme (light and dark). Change colours here only.
- `src/config/` — site name (`site.ts`) and course list (`courses.ts`)
- `src/lib/` — shared helper code used by the pages
- `public/` — pictures (course banners, logos)

Server code (`src/server`, `src/app/api`) and the database are not included.

## Tools

Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui (Radix), lucide icons.
Next.js 16 differs from older versions; its guide is in `node_modules/next/dist/docs/` after installing.

## Running it

The pages read data through the server code, so to run the site you need the
whole project: https://github.com/MNasir-creator/Skilio-building
(clone it, `npm install`, copy `.env.example` to `.env.local`, `npm run dev`).
You can still read and edit these files without running them.

## Rules for changes

- Colours only through the tokens in `globals.css`, light and dark mode both.
- Keep pages usable on phones and with a keyboard.
- Run `npm run check` in the full project before sending changes back.
- Never put passwords or keys in these files.
