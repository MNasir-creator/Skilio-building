-- SAMPLE CONTENT for review. Every row is marked is_sample = true.
-- The path and course are published so the structure is visible; the three
-- lessons are DRAFTS until an admin publishes them.
-- Loaded automatically by `supabase start` / `supabase db reset` (local and CI).
-- Safe to run more than once.

insert into public.learning_paths (id, slug, title, summary, position, status, is_sample) values
  ('10000000-0000-4000-8000-000000000001', 'python', 'Python',
   'Start from zero and write real Python: values, variables, decisions, loops and functions.',
   1, 'published', true)
on conflict (id) do nothing;

insert into public.courses (id, path_id, slug, title, summary, position, status, is_sample) values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001',
   'python-basics', 'Python basics',
   'Your first programs: printing, variables and making decisions.', 1, 'published', true)
on conflict (id) do nothing;

insert into public.modules (id, course_id, title, position) values
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001',
   'Getting started', 1)
on conflict (id) do nothing;

insert into public.lessons (id, module_id, slug, title, summary, body_md, estimated_minutes, position, status, is_sample) values
(
  '40000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001',
  'your-first-python-program', 'Your first Python program',
  'Print text to the screen and leave notes for yourself with comments.',
  $md$Python runs your code **from top to bottom**, one line at a time. The simplest useful line shows something on the screen with `print`.

```python
print("Hello, Skilio!")
print(2 + 3)
```

This shows:

```text
Hello, Skilio!
5
```

## Text and numbers

Text goes inside quotes and is called a **string**. Numbers do not need quotes, and Python can do maths with them.

```python
print("2 + 3")   # prints the text: 2 + 3
print(2 + 3)     # prints the result: 5
```

## Comments

Everything after a `#` on a line is a **comment**. Python ignores it. Use comments to explain *why* your code does something.

```python
# Greet the user before anything else
print("Welcome!")
```

## Try it

Write two lines: one that prints your name, and one that prints how many days are in a week, calculated as `5 + 2`.
$md$,
  8, 1, 'draft', true
),
(
  '40000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000001',
  'variables-and-types', 'Variables and types',
  'Store values in names and learn the four basic types: int, float, str and bool.',
  $md$A **variable** is a name that points to a value. You create one with `=`.

```python
city = "Lahore"
year = 2026
temperature = 31.5
is_raining = False
```

## The four basic types

| Type    | Example        | Used for              |
|---------|----------------|-----------------------|
| `int`   | `2026`         | whole numbers         |
| `float` | `31.5`         | numbers with decimals |
| `str`   | `"Lahore"`     | text                  |
| `bool`  | `True`, `False`| yes / no answers      |

Ask Python for a value's type with `type()`:

```python
print(type(year))         # <class 'int'>
print(type(temperature))  # <class 'float'>
```

## Putting values into text

An **f-string** starts with `f` and puts values inside `{ }`:

```python
print(f"{city} is {temperature} degrees today.")
```

## Changing a variable

A variable can point to a new value at any time:

```python
year = year + 1
print(year)  # 2027
```

## Try it

Create `price = 250` and `quantity = 3`, then print `Total: 750` using an f-string.
$md$,
  10, 2, 'draft', true
),
(
  '40000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000001',
  'making-decisions-with-if', 'Making decisions with if',
  'Compare values and run different code depending on the result.',
  $md$Programs often need to choose. Python chooses with `if`, `elif` and `else`.

```python
score = 72

if score >= 80:
    print("Distinction")
elif score >= 50:
    print("Pass")
else:
    print("Try again")
```

This prints `Pass`. Python checks each condition **in order** and runs the first block whose condition is `True`.

## Comparisons

| Operator | Means                    |
|----------|--------------------------|
| `==`     | equal to                 |
| `!=`     | not equal to             |
| `<` `>`  | less than / greater than |
| `<=` `>=`| at most / at least       |

Note the difference: `=` **stores** a value, `==` **compares** two values.

## Indentation matters

The lines inside an `if` block are indented by four spaces. That is how Python knows which lines belong to the block.

## Combining conditions

Use `and`, `or` and `not`:

```python
age = 19
has_ticket = True

if age >= 18 and has_ticket:
    print("Welcome in")
```

## Try it

Write code that prints `Even` when a number is divisible by 2 and `Odd` otherwise. Hint: `n % 2 == 0`.
$md$,
  12, 3, 'draft', true
)
on conflict (id) do nothing;

insert into public.quizzes (id, lesson_id, pass_percent) values
  ('50000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', 70),
  ('50000000-0000-4000-8000-000000000002', '40000000-0000-4000-8000-000000000002', 70),
  ('50000000-0000-4000-8000-000000000003', '40000000-0000-4000-8000-000000000003', 70)
on conflict (id) do nothing;

insert into public.quiz_questions (id, quiz_id, position, prompt, kind, options) values
  -- Lesson 1
  ('60000000-0000-4000-8000-000000000101', '50000000-0000-4000-8000-000000000001', 1,
   'What does `print(2 + 3)` show?', 'single',
   '[{"id":"a","text":"2 + 3"},{"id":"b","text":"5"},{"id":"c","text":"23"},{"id":"d","text":"An error"}]'),
  ('60000000-0000-4000-8000-000000000102', '50000000-0000-4000-8000-000000000001', 2,
   'Which line is a comment?', 'single',
   '[{"id":"a","text":"print(\"# hello\")"},{"id":"b","text":"# say hello"},{"id":"c","text":"\"say hello\""}]'),
  ('60000000-0000-4000-8000-000000000103', '50000000-0000-4000-8000-000000000001', 3,
   'In which order does Python run the lines of a simple program?', 'single',
   '[{"id":"a","text":"Top to bottom"},{"id":"b","text":"Bottom to top"},{"id":"c","text":"In a random order"}]'),
  -- Lesson 2
  ('60000000-0000-4000-8000-000000000201', '50000000-0000-4000-8000-000000000002', 1,
   'What is the type of `31.5`?', 'single',
   '[{"id":"a","text":"int"},{"id":"b","text":"float"},{"id":"c","text":"str"},{"id":"d","text":"bool"}]'),
  ('60000000-0000-4000-8000-000000000202', '50000000-0000-4000-8000-000000000002', 2,
   'Which of these are valid `bool` values? Choose all that apply.', 'multiple',
   '[{"id":"a","text":"True"},{"id":"b","text":"\"True\""},{"id":"c","text":"False"},{"id":"d","text":"yes"}]'),
  ('60000000-0000-4000-8000-000000000203', '50000000-0000-4000-8000-000000000002', 3,
   'With `price = 250` and `quantity = 3`, what does `print(f"Total: {price * quantity}")` show?', 'single',
   '[{"id":"a","text":"Total: {price * quantity}"},{"id":"b","text":"Total: 2503"},{"id":"c","text":"Total: 750"}]'),
  -- Lesson 3
  ('60000000-0000-4000-8000-000000000301', '50000000-0000-4000-8000-000000000003', 1,
   'With `score = 72`, what does the example program print?', 'single',
   '[{"id":"a","text":"Distinction"},{"id":"b","text":"Pass"},{"id":"c","text":"Try again"}]'),
  ('60000000-0000-4000-8000-000000000302', '50000000-0000-4000-8000-000000000003', 2,
   'Which operator checks whether two values are equal?', 'single',
   '[{"id":"a","text":"="},{"id":"b","text":"=="},{"id":"c","text":"!="}]'),
  ('60000000-0000-4000-8000-000000000303', '50000000-0000-4000-8000-000000000003', 3,
   'How does Python know which lines belong inside an `if` block?', 'single',
   '[{"id":"a","text":"They are indented"},{"id":"b","text":"They end with a semicolon"},{"id":"c","text":"They are in curly braces"}]')
on conflict (id) do nothing;

insert into public.quiz_answer_keys (question_id, correct_option_ids, explanation) values
  ('60000000-0000-4000-8000-000000000101', '{b}', 'Without quotes, 2 + 3 is maths, so Python prints the result: 5.'),
  ('60000000-0000-4000-8000-000000000102', '{b}', 'A comment starts with #. Inside quotes, # is just part of a string.'),
  ('60000000-0000-4000-8000-000000000103', '{a}', 'Python runs a program from the first line to the last.'),
  ('60000000-0000-4000-8000-000000000201', '{b}', 'Numbers with a decimal point are floats.'),
  ('60000000-0000-4000-8000-000000000202', '{a,c}', 'True and False (no quotes, capital letter) are the only bool values. "True" in quotes is a string.'),
  ('60000000-0000-4000-8000-000000000203', '{c}', 'Python works out price * quantity = 750 inside the braces.'),
  ('60000000-0000-4000-8000-000000000301', '{b}', '72 is not >= 80, but it is >= 50, so the elif block runs.'),
  ('60000000-0000-4000-8000-000000000302', '{b}', '== compares; a single = stores a value in a variable.'),
  ('60000000-0000-4000-8000-000000000303', '{a}', 'Python uses indentation (four spaces) to group lines into blocks.')
on conflict (question_id) do nothing;

-- XP engine: the sample Python course's primary skill is Python.
insert into public.activity_skills (activity_type, activity_id, skill_id, is_primary)
select 'course', c.id, s.id, true
  from public.courses c join public.skills s on s.slug = 'python'
 where c.slug = 'python-basics'
on conflict do nothing;
