-- Sample hackathon for local development and previews. Marked is_sample so the
-- UI labels it "Sample". Dates are relative to when the seed runs: registration
-- is open now, submissions close in three weeks.
insert into public.hackathons (
  slug, title, summary, organizer_name, brief_md, prizes_md,
  registration_opens_at, registration_closes_at, submission_deadline,
  allow_solo, min_team_size, max_team_size, status, is_sample, published_at
) values (
  'sample-city-data-sprint',
  'City Data Sprint',
  'Build a small tool that answers one real question with open city data.',
  'Sample Events Team',
  E'## The challenge\n\nPick one open city dataset (transport, air quality, housing, weather) and build something that answers **one clear question** with it: a notebook, a small dashboard or a script.\n\n## Rules\n\n- Work alone or in a team of up to 4.\n- Your repository must be public on GitHub and include a README that explains how to run it.\n- Only work done during the event counts.\n\n## What to submit\n\nA GitHub repository link, an optional demo link and a short description.',
  E'- Gold, Silver and Bronze event medals for the top three entries\n- Every team member who logged accepted work gets team XP',
  now() - interval '1 day', now() + interval '14 days', now() + interval '21 days',
  true, 1, 4, 'published', true, now()
) on conflict (slug) do nothing;

insert into public.hackathon_criteria (hackathon_id, position, title, description, weight)
select h.id, c.position, c.title, c.description, c.weight
  from public.hackathons h
  cross join (values
    (1, 'Insight', 'Does it answer a real question clearly and correctly?', 3),
    (2, 'Code quality', 'Readable, tested where it matters, runs from the README.', 2),
    (3, 'Presentation', 'Charts and text a non-expert can follow.', 1)
  ) as c (position, title, description, weight)
 where h.slug = 'sample-city-data-sprint'
on conflict (hackathon_id, position) do nothing;

insert into public.hackathon_announcements (hackathon_id, title, body_md)
select h.id, 'Welcome to the sprint', 'Registration is open. Questions about datasets? Post them in your team chat and share what you find.'
  from public.hackathons h
 where h.slug = 'sample-city-data-sprint'
   and not exists (select 1 from public.hackathon_announcements a where a.hackathon_id = h.id);
