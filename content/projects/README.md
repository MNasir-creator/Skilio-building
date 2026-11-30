# Projects

One folder per project, `NN-slug/`:

- `project.json`: title, summary, kind (`guided` or `real_world`), `team_allowed`, `pass_percent`,
  skill (`python`, `numpy`, `pandas`, `cpp`), `steps` (guided projects) and `rubric`
  (criteria with a title, description and weight 1-10; each is scored 0-4 by a mentor).
- `brief.md`: what the learner reads (Markdown, no raw HTML).

A review passes with at least `pass_percent` of the weighted points and no criterion scored 0.
Run `npm run content:build` after editing and commit the result.
