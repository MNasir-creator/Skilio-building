# Tutorial content

Each folder is one course shown at `/courses/<course-slug>`.

- `course.json`: the path and course the pages belong to.
- `NN-<slug>.md`: one page. The number sets the order. Front matter (YAML) holds
  `title`, `summary`, `chapter`, `minutes` and an optional `quiz`.

Quiz format:

```yaml
quiz:
  - q: "What does `print(2 + 3)` show?"
    kind: single        # or multiple
    options: ["2 + 3", "5"]
    correct: [1]        # zero-based indexes into options
    explain: "Shown only after the learner passes."
```

Run `npm run content:build` to regenerate `supabase/seeds/tutorials.sql`.
The database is the source of truth after the first load: re-running the seed
never overwrites pages an admin has edited (inserts use `on conflict do nothing`).

## Writing long pages (house style)

Every page teaches one topic in depth, in plain English, for beginners and
working professionals. Aim for 1,000-1,800 words:

1. An opening paragraph: what the topic is and why it matters, in everyday words.
2. Sections (`##`) that each introduce one idea, with a short explanation first
   and then an example. Prefer several small examples over one big one.
3. Show the output of an example in a ` ```text ` block directly after the
   ` ```python ` block. `npm run content:check` runs every Python example and
   fails if the printed output differs from that block, so outputs are never
   made up.
4. A `## Common mistakes` section with the errors learners really make.
5. A `## Summary` with the key points as a short list.
6. A quiz of 4-5 questions in the front matter, each with an `explain`.

Examples must run on their own (no `input()`, no network, no files outside the
example). An example that is meant to fail ends with a comment such as
`# NameError: name 'x' is not defined` and is marked with the language
` ```python-error `, which is shown as Python but not run by the checker.
Python, NumPy and Pandas examples get "Try it yourself" on the site.
