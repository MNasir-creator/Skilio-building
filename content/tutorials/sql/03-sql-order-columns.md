---
title: Sorting, limits and calculated columns
summary: Sort results with ORDER BY, keep the top rows with LIMIT, remove duplicates with DISTINCT, rename with AS, calculate new columns and label rows with CASE.
chapter: Asking questions
minutes: 11
quiz:
  - q: "Which query returns the three largest orders?"
    kind: single
    options: ["SELECT * FROM orders ORDER BY amount DESC LIMIT 3", "SELECT * FROM orders LIMIT 3 ORDER BY amount", "SELECT TOP amount FROM orders"]
    correct: [0]
    explain: "Sort from largest to smallest with DESC, then keep the first three rows with LIMIT. LIMIT always comes last."
  - q: "What does SELECT DISTINCT city FROM orders return?"
    kind: single
    options: ["Each city once", "Cities that appear only once", "The number of cities"]
    correct: [0]
    explain: "DISTINCT removes duplicate rows from the result, so each city appears once."
  - q: "In ORDER BY city, amount DESC, how are rows with the same city ordered?"
    kind: single
    options: ["By amount, largest first", "Randomly", "By amount, smallest first"]
    correct: [0]
    explain: "The second column breaks ties within the first, using its own direction (DESC)."
  - q: "What does CASE WHEN amount >= 100 THEN 'big' ELSE 'normal' END produce?"
    kind: single
    options: ["A label for each row", "A filter that removes small orders", "An error"]
    correct: [0]
    explain: "CASE calculates a value for each row; it does not remove rows."
---
`WHERE` chooses rows; the clauses on this page shape the result. You will sort rows (`ORDER BY`), keep only the first few (`LIMIT`), remove duplicates (`DISTINCT`), give columns readable names (`AS`), calculate new columns, and label rows with `CASE`. Together with `WHERE`, these cover a large share of everyday analyst queries, such as "the ten best-selling products this week, with their price including tax".

The examples use a small `products` table:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE products (name TEXT, category TEXT, price REAL, stock INTEGER);
INSERT INTO products VALUES
  ('Green tea', 'drinks', 4.5, 120), ('Coffee beans', 'drinks', 12.0, 40),
  ('Teapot', 'kitchen', 25.0, 8), ('Mug', 'kitchen', 6.0, 75),
  ('Honey', 'food', 9.5, 0), ('Biscuits', 'food', 3.0, 200);
""")
print(pd.read_sql_query("SELECT * FROM products", db))
```

```text
           name category  price  stock
0     Green tea   drinks    4.5    120
1  Coffee beans   drinks   12.0     40
2        Teapot  kitchen   25.0      8
3           Mug  kitchen    6.0     75
4         Honey     food    9.5      0
5      Biscuits     food    3.0    200
```

## ORDER BY

Without `ORDER BY`, a database may return rows **in any order**, and that order can change between runs. If the order matters, always sort. `ASC` (ascending, the default) goes from small to large or A to Z; `DESC` goes the other way.

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE products (name TEXT, category TEXT, price REAL, stock INTEGER);
INSERT INTO products VALUES
  ('Green tea', 'drinks', 4.5, 120), ('Coffee beans', 'drinks', 12.0, 40),
  ('Teapot', 'kitchen', 25.0, 8), ('Mug', 'kitchen', 6.0, 75),
  ('Honey', 'food', 9.5, 0), ('Biscuits', 'food', 3.0, 200);
""")
print(pd.read_sql_query("SELECT name, price FROM products ORDER BY price DESC", db))
print(pd.read_sql_query(
    "SELECT category, name, price FROM products ORDER BY category, price DESC", db))
```

```text
           name  price
0        Teapot   25.0
1  Coffee beans   12.0
2         Honey    9.5
3           Mug    6.0
4     Green tea    4.5
5      Biscuits    3.0
  category          name  price
0   drinks  Coffee beans   12.0
1   drinks     Green tea    4.5
2     food         Honey    9.5
3     food      Biscuits    3.0
4  kitchen        Teapot   25.0
5  kitchen           Mug    6.0
```

With several columns, the second one only decides the order **within** equal values of the first: products are grouped by category (A to Z), and inside each category the most expensive comes first.

## LIMIT

`LIMIT n` keeps only the first `n` rows of the result. Combined with `ORDER BY`, it answers "top N" questions:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE products (name TEXT, category TEXT, price REAL, stock INTEGER);
INSERT INTO products VALUES
  ('Green tea', 'drinks', 4.5, 120), ('Coffee beans', 'drinks', 12.0, 40),
  ('Teapot', 'kitchen', 25.0, 8), ('Mug', 'kitchen', 6.0, 75),
  ('Honey', 'food', 9.5, 0), ('Biscuits', 'food', 3.0, 200);
""")
print(db.execute("SELECT name, price FROM products ORDER BY price DESC LIMIT 3").fetchall())
print(db.execute("SELECT name, stock FROM products ORDER BY stock LIMIT 2").fetchall())
```

```text
[('Teapot', 25.0), ('Coffee beans', 12.0), ('Honey', 9.5)]
[('Honey', 0), ('Teapot', 8)]
```

`LIMIT` is also useful for peeking at a big table: `SELECT * FROM events LIMIT 10`. SQL Server writes `SELECT TOP 10 ...` instead, and some databases use `FETCH FIRST 10 ROWS ONLY`, but the idea is the same.

## DISTINCT

`DISTINCT` removes duplicate rows from the result:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE products (name TEXT, category TEXT, price REAL, stock INTEGER);
INSERT INTO products VALUES
  ('Green tea', 'drinks', 4.5, 120), ('Coffee beans', 'drinks', 12.0, 40),
  ('Teapot', 'kitchen', 25.0, 8), ('Mug', 'kitchen', 6.0, 75),
  ('Honey', 'food', 9.5, 0), ('Biscuits', 'food', 3.0, 200);
""")
print(db.execute("SELECT DISTINCT category FROM products ORDER BY category").fetchall())
print(db.execute("SELECT COUNT(DISTINCT category) FROM products").fetchone())
```

```text
[('drinks',), ('food',), ('kitchen',)]
(3,)
```

`DISTINCT` applies to the whole row, so `SELECT DISTINCT category, name` would return every product again, since each pair is unique.

## Calculated columns and AS

You can calculate new values in `SELECT` with `+`, `-`, `*`, `/` and functions, and give the result a name with `AS` (an **alias**):

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE products (name TEXT, category TEXT, price REAL, stock INTEGER);
INSERT INTO products VALUES
  ('Green tea', 'drinks', 4.5, 120), ('Coffee beans', 'drinks', 12.0, 40),
  ('Teapot', 'kitchen', 25.0, 8), ('Mug', 'kitchen', 6.0, 75),
  ('Honey', 'food', 9.5, 0), ('Biscuits', 'food', 3.0, 200);
""")
query = """
SELECT name,
       price,
       ROUND(price * 1.17, 2) AS price_with_tax,
       price * stock          AS stock_value,
       UPPER(category)        AS category
FROM products
ORDER BY stock_value DESC
"""
print(pd.read_sql_query(query, db))
```

```text
           name  price  price_with_tax  stock_value category
0      Biscuits    3.0            3.51        600.0     FOOD
1     Green tea    4.5            5.26        540.0   DRINKS
2  Coffee beans   12.0           14.04        480.0   DRINKS
3           Mug    6.0            7.02        450.0  KITCHEN
4        Teapot   25.0           29.25        200.0  KITCHEN
5         Honey    9.5           11.11          0.0     FOOD
```

Useful functions available almost everywhere: `ROUND`, `ABS`, `UPPER`, `LOWER`, `LENGTH`, `TRIM`, `SUBSTR` and `||` to join text (`first_name || ' ' || last_name`).

Watch out for **whole-number division**: in SQLite and PostgreSQL, `7 / 2` is `3` when both numbers are integers. Write `7 * 1.0 / 2` or use a `REAL` column to get `3.5`.

```python
import sqlite3

db = sqlite3.connect(":memory:")
print(db.execute("SELECT 7 / 2, 7 * 1.0 / 2, 7 % 2").fetchone())
```

```text
(3, 3.5, 1)
```

## Labelling rows with CASE

`CASE` is SQL's if/else. It checks conditions in order and returns the value of the first one that is true:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE products (name TEXT, category TEXT, price REAL, stock INTEGER);
INSERT INTO products VALUES
  ('Green tea', 'drinks', 4.5, 120), ('Coffee beans', 'drinks', 12.0, 40),
  ('Teapot', 'kitchen', 25.0, 8), ('Mug', 'kitchen', 6.0, 75),
  ('Honey', 'food', 9.5, 0), ('Biscuits', 'food', 3.0, 200);
""")
query = """
SELECT name, stock,
       CASE
         WHEN stock = 0 THEN 'sold out'
         WHEN stock < 50 THEN 'reorder soon'
         ELSE 'ok'
       END AS stock_status
FROM products
ORDER BY stock
"""
print(pd.read_sql_query(query, db))
```

```text
           name  stock  stock_status
0         Honey      0      sold out
1        Teapot      8  reorder soon
2  Coffee beans     40  reorder soon
3           Mug     75            ok
4     Green tea    120            ok
5      Biscuits    200            ok
```

`CASE` is often used to create categories for reports ("small / medium / large order") and, combined with `SUM`, to count several things in one query, which the next page shows.

## The order of clauses

The clauses of a query must be written in this order, even though the database processes them in a different one:

```
SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT ...
```

The database first picks the table (`FROM`), filters rows (`WHERE`), groups and filters groups (`GROUP BY`, `HAVING`), calculates the `SELECT` list, and only then sorts and limits. That is why you can `ORDER BY` an alias like `stock_value`, but in most databases you **cannot** use that alias in `WHERE`: when `WHERE` runs, the alias does not exist yet.

## Common mistakes

- **Relying on the "natural" order** of rows without `ORDER BY`.
- **`LIMIT` without `ORDER BY`** for "top" questions: you get *some* rows, not the top ones.
- **Using an alias in `WHERE`.** Repeat the expression, or use a subquery (covered later).
- **Integer division** turning 7 / 2 into 3.

## Summary

- `ORDER BY col [ASC|DESC]` sorts; extra columns break ties.
- `LIMIT n` keeps the first n rows; combine it with `ORDER BY` for top-N lists.
- `DISTINCT` removes duplicate rows; `COUNT(DISTINCT col)` counts different values.
- Calculate columns in `SELECT` and name them with `AS`.
- `CASE WHEN ... THEN ... ELSE ... END` labels each row.
- Clauses are written in a fixed order: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.
