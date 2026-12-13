---
title: Filtering rows with WHERE
summary: Keep only the rows you need with comparisons, AND, OR and NOT, IN, BETWEEN, LIKE patterns, and the special rules for missing values (NULL).
chapter: Asking questions
minutes: 12
quiz:
  - q: "Which condition finds orders from Lahore or Karachi?"
    kind: multiple
    options: ["city IN ('Lahore', 'Karachi')", "city = 'Lahore' OR city = 'Karachi'", "city = 'Lahore' AND city = 'Karachi'"]
    correct: [0, 1]
    explain: "IN is a short form of several OR comparisons. AND would need one city to equal both names at once, which never happens."
  - q: "Which rows does amount BETWEEN 20 AND 40 keep?"
    kind: single
    options: ["20 to 40, including both ends", "Above 20 and below 40", "Exactly 20 and exactly 40"]
    correct: [0]
    explain: "BETWEEN includes both boundaries."
  - q: "How do you find rows where email is missing?"
    kind: single
    options: ["WHERE email = NULL", "WHERE email IS NULL", "WHERE email = ''"]
    correct: [1]
    explain: "NULL is not equal to anything, not even NULL. Use IS NULL. An empty string is a different value from NULL."
  - q: "Which names does LIKE 'A%' match?"
    kind: single
    options: ["Names that start with A", "Names that end with A", "Names that are exactly 'A%'"]
    correct: [0]
    explain: "% matches any number of characters, so 'A%' means A followed by anything."
---
Real tables have thousands or millions of rows, and almost every question is about some of them: orders above 100 dollars, customers in one city, sign-ups last week. The **`WHERE`** clause keeps only the rows that match a condition. This page covers comparisons, combining conditions, handy shortcuts (`IN`, `BETWEEN`, `LIKE`) and the trickiest part of SQL for beginners: missing values, called `NULL`.

All examples on this page use this `orders` table:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER, customer TEXT, city TEXT, amount REAL, day TEXT, coupon TEXT);
INSERT INTO orders VALUES
  (1, 'Ana',   'Lahore',     40, '2026-01-03', NULL),
  (2, 'Bilal', 'Karachi',    25, '2026-01-04', 'NEW10'),
  (3, 'Chen',  'Islamabad', 120, '2026-01-04', NULL),
  (4, 'Ana',   'Lahore',     60, '2026-01-09', 'SPRING'),
  (5, 'Dana',  'Karachi',    15, '2026-01-12', NULL),
  (6, 'Eli',   'Lahore',     95, '2026-01-15', 'NEW10');
""")
print(pd.read_sql_query("SELECT * FROM orders", db))
```

```text
   id customer       city  amount         day  coupon
0   1      Ana     Lahore    40.0  2026-01-03     NaN
1   2    Bilal    Karachi    25.0  2026-01-04   NEW10
2   3     Chen  Islamabad   120.0  2026-01-04     NaN
3   4      Ana     Lahore    60.0  2026-01-09  SPRING
4   5     Dana    Karachi    15.0  2026-01-12     NaN
5   6      Eli     Lahore    95.0  2026-01-15   NEW10
```

The coupon column is empty (NULL in SQL) for three orders; Pandas shows a missing value as `NaN`.

## Comparisons

`WHERE` takes a condition that is true or false for each row. Only rows where it is true are returned. The comparison operators are `=`, `<>` (or `!=`), `<`, `<=`, `>` and `>=`.

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER, customer TEXT, city TEXT, amount REAL, day TEXT, coupon TEXT);
INSERT INTO orders VALUES
  (1, 'Ana', 'Lahore', 40, '2026-01-03', NULL), (2, 'Bilal', 'Karachi', 25, '2026-01-04', 'NEW10'),
  (3, 'Chen', 'Islamabad', 120, '2026-01-04', NULL), (4, 'Ana', 'Lahore', 60, '2026-01-09', 'SPRING'),
  (5, 'Dana', 'Karachi', 15, '2026-01-12', NULL), (6, 'Eli', 'Lahore', 95, '2026-01-15', 'NEW10');
""")
print(pd.read_sql_query("SELECT id, customer, amount FROM orders WHERE amount >= 60", db))
print(pd.read_sql_query("SELECT id, city FROM orders WHERE city <> 'Lahore'", db))
print(pd.read_sql_query("SELECT id, day FROM orders WHERE day < '2026-01-05'", db))
```

```text
   id customer  amount
0   3     Chen   120.0
1   4      Ana    60.0
2   6      Eli    95.0
   id       city
0   2    Karachi
1   3  Islamabad
2   5    Karachi
   id         day
0   1  2026-01-03
1   2  2026-01-04
2   3  2026-01-04
```

Dates stored as `YYYY-MM-DD` text compare correctly, because the largest unit (the year) comes first.

## AND, OR and NOT

Combine conditions with `AND` (both must be true), `OR` (at least one is true) and `NOT` (reverses a condition). When you mix `AND` and `OR`, **use brackets**: `AND` is evaluated before `OR`, which often is not what you meant.

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER, customer TEXT, city TEXT, amount REAL, day TEXT, coupon TEXT);
INSERT INTO orders VALUES
  (1, 'Ana', 'Lahore', 40, '2026-01-03', NULL), (2, 'Bilal', 'Karachi', 25, '2026-01-04', 'NEW10'),
  (3, 'Chen', 'Islamabad', 120, '2026-01-04', NULL), (4, 'Ana', 'Lahore', 60, '2026-01-09', 'SPRING'),
  (5, 'Dana', 'Karachi', 15, '2026-01-12', NULL), (6, 'Eli', 'Lahore', 95, '2026-01-15', 'NEW10');
""")
q1 = "SELECT id FROM orders WHERE city = 'Lahore' AND amount > 50"
q2 = "SELECT id FROM orders WHERE city = 'Karachi' OR amount > 100"
wrong = "SELECT id FROM orders WHERE city = 'Lahore' OR city = 'Karachi' AND amount > 50"
right = "SELECT id FROM orders WHERE (city = 'Lahore' OR city = 'Karachi') AND amount > 50"
for q in (q1, q2, wrong, right):
    print([row[0] for row in db.execute(q)])
```

```text
[4, 6]
[2, 3, 5]
[1, 4, 6]
[4, 6]
```

The "wrong" query is read as `Lahore OR (Karachi AND amount > 20)`, so it keeps every Lahore order regardless of the amount, including order 1 for 40. The brackets in the "right" query say what we meant: orders from either city that are above 50.

## IN and BETWEEN

`IN` checks against a list of values, and `BETWEEN` checks a range **including both ends**:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER, customer TEXT, city TEXT, amount REAL, day TEXT, coupon TEXT);
INSERT INTO orders VALUES
  (1, 'Ana', 'Lahore', 40, '2026-01-03', NULL), (2, 'Bilal', 'Karachi', 25, '2026-01-04', 'NEW10'),
  (3, 'Chen', 'Islamabad', 120, '2026-01-04', NULL), (4, 'Ana', 'Lahore', 60, '2026-01-09', 'SPRING'),
  (5, 'Dana', 'Karachi', 15, '2026-01-12', NULL), (6, 'Eli', 'Lahore', 95, '2026-01-15', 'NEW10');
""")
print(db.execute("SELECT id FROM orders WHERE customer IN ('Ana', 'Dana')").fetchall())
print(db.execute("SELECT id FROM orders WHERE amount BETWEEN 25 AND 60").fetchall())
print(db.execute("SELECT id FROM orders WHERE day BETWEEN '2026-01-04' AND '2026-01-09'").fetchall())
print(db.execute("SELECT id FROM orders WHERE city NOT IN ('Lahore')").fetchall())
```

```text
[(1,), (4,), (5,)]
[(1,), (2,), (4,)]
[(2,), (3,), (4,)]
[(2,), (3,), (5,)]
```

## Text patterns with LIKE

`LIKE` matches text against a pattern with two wildcards:

- `%` matches any number of characters (including none),
- `_` matches exactly one character.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE products (name TEXT);
INSERT INTO products VALUES ('Green tea'), ('Black tea'), ('Teapot'), ('Coffee'), ('Tea cup');
""")
print(db.execute("SELECT name FROM products WHERE name LIKE '%tea%'").fetchall())
print(db.execute("SELECT name FROM products WHERE name LIKE 'Tea%'").fetchall())
print(db.execute("SELECT name FROM products WHERE name LIKE '_offee'").fetchall())
```

```text
[('Green tea',), ('Black tea',), ('Teapot',), ('Tea cup',)]
[('Teapot',), ('Tea cup',)]
[('Coffee',)]
```

In SQLite, `LIKE` ignores the case of English letters, so `'%tea%'` also matched "Teapot". PostgreSQL's `LIKE` is case-sensitive and offers `ILIKE` for case-insensitive matching. Behaviour like this is one of the small differences between databases.

## NULL: missing values

`NULL` means "unknown" or "missing". It is not zero and not an empty string, and it follows its own rules: **any comparison with NULL is unknown**, so `coupon = NULL` is never true. Use `IS NULL` and `IS NOT NULL` instead:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER, customer TEXT, city TEXT, amount REAL, day TEXT, coupon TEXT);
INSERT INTO orders VALUES
  (1, 'Ana', 'Lahore', 40, '2026-01-03', NULL), (2, 'Bilal', 'Karachi', 25, '2026-01-04', 'NEW10'),
  (3, 'Chen', 'Islamabad', 120, '2026-01-04', NULL), (4, 'Ana', 'Lahore', 60, '2026-01-09', 'SPRING'),
  (5, 'Dana', 'Karachi', 15, '2026-01-12', NULL), (6, 'Eli', 'Lahore', 95, '2026-01-15', 'NEW10');
""")
print("= NULL:     ", db.execute("SELECT id FROM orders WHERE coupon = NULL").fetchall())
print("IS NULL:    ", db.execute("SELECT id FROM orders WHERE coupon IS NULL").fetchall())
print("<> 'NEW10': ", db.execute("SELECT id FROM orders WHERE coupon <> 'NEW10'").fetchall())
print("with NULLs: ", db.execute(
    "SELECT id FROM orders WHERE coupon <> 'NEW10' OR coupon IS NULL").fetchall())
```

```text
= NULL:      []
IS NULL:     [(1,), (3,), (5,)]
<> 'NEW10':  [(4,)]
with NULLs:  [(1,), (3,), (4,), (5,)]
```

Notice the third query: "coupon is not NEW10" silently dropped the orders with no coupon, because `NULL <> 'NEW10'` is unknown, not true. When a column can contain NULL, ask yourself whether those rows should be included and add `OR column IS NULL` if so.

`COALESCE(column, default)` replaces NULL with a value, which is handy for display: `SELECT COALESCE(coupon, 'none') FROM orders`.

## Common mistakes

- **`= NULL` instead of `IS NULL`.** It never matches anything.
- **Mixing AND and OR without brackets.**
- **Forgetting that BETWEEN includes both ends**, especially with dates and times: `BETWEEN '2026-01-01' AND '2026-01-31'` misses times later on 31 January if the column holds date and time.
- **Assuming LIKE is case-insensitive everywhere.** It depends on the database.

## Summary

- `WHERE condition` keeps only the rows where the condition is true.
- Combine conditions with `AND`, `OR` and `NOT`, and use brackets when mixing them.
- `IN (...)` checks a list; `BETWEEN a AND b` checks a range including both ends.
- `LIKE` matches patterns: `%` for any text, `_` for one character.
- NULL means missing; test it with `IS NULL` / `IS NOT NULL`, and remember that comparisons with NULL are never true.
