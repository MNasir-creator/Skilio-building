-- Skills for the Data Science career track courses (Statistics, SQL, Data
-- visualization, Machine learning). Each tutorial course gives its XP to the
-- skill whose slug is its content folder name, so these rows must exist before
-- the course seed (or the admin "Update courses" import) runs.
-- Data only: the skills table, its RLS and grants are unchanged.
insert into public.skills (slug, name, position) values
  ('statistics', 'Statistics', 5),
  ('sql', 'SQL', 6),
  ('data-visualization', 'Data visualization', 7),
  ('machine-learning', 'Machine learning', 8)
on conflict (slug) do nothing;
