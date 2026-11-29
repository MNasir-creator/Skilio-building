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
