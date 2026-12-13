# Coding problems

One folder per problem, `NN-slug/` or `NNN-slug/` (numbered in the order they are listed):

- `problem.json`: title, difficulty, topic, function name, limits, comparison settings.
- `statement.md`: what the learner reads (Markdown, no raw HTML).
- `starter.py`: the code the editor starts with. It must NOT pass.
- `solution.py`: the reference solution. Server only, never sent to the browser.
- `explanation.md`: a detailed walkthrough (idea, steps, cost, common mistakes and a worked answer).
  Only learners who passed the problem can read it (RLS on `problem_explanations`).
- `tests.json`: `samples` (shown on the page, used by Run) and `hidden`
  (server only). Each test is `{ "args": [...], "expected": ... }`.

DataFrames are written as `{"__dataframe__": {"columns": [...], "data": [[...], ...]}}`.

After editing, run `npm run content:build` and commit the result.
`tests/grader` checks that every solution passes every test and every starter fails.
