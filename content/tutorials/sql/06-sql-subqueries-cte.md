---
title: Subqueries and WITH (CTEs)
summary: Use the result of one query inside another, compare rows with an overall value, filter with IN and EXISTS, and write long queries step by step with WITH.
chapter: Combining tables
minutes: 12
quiz:
  - q: "What does this find? SELECT name FROM products WHERE price > (SELECT AVG(price) FROM products)"
    kind: single
    options: ["Products priced above the average price", "The average price", "Products with no price"]
    correct: [0]
    explain: "The inner query returns one number, the average price, and the outer query compares every product with it."
  - q: "What is a CTE?"
    kind: single
    options: ["A named temporary result defined with WITH at the start of a query", "A kind of index", "A table stored on disk"]
    correct: [0]
    explain: "A common table expression (WITH name AS (...)) names a step of a query so later steps can use it."
  - q: "Why do analysts like CTEs?"
    kind: multiple
    options: ["Long queries read top to bottom like steps", "Each step can be tested on its own", "They always make queries faster"]
    correct: [0, 1]
    explain: "CTEs are about readability and testability. Speed depends on the database."
  - q: "Which is safest when the subquery's column may contain NULL?"
    kind: single
    options: ["NOT EXISTS", "NOT IN", "Both behave the same"]
    correct: [0]
    explain: "If the list contains a NULL, x NOT IN (...) is never true, so NOT IN returns no rows. NOT EXISTS is not affected."
---
Some questions need two steps. "Which products cost more than the average?" first needs the average, then a comparison. "Which customers spent more than 100 dollars in total?" first needs totals per customer, then a filter, and perhaps a join with another table. SQL lets you put one query inside another (a **subquery**), and with **`WITH`** you can name each step and write a long analysis as a readable sequence. This page covers both.

## A subquery that returns one value

A subquery in brackets runs first, and its result is used by the outer query. When it returns a single value, you can use it anywhere a number fits:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE products (name TEXT, category TEXT, price REAL);
INSERT INTO products VALUES
  ('Green tea', 'drinks', 4.5), ('Coffee beans', 'drinks', 12.0), ('Teapot', 'kitchen', 25.0),
  ('Mug', 'kitchen', 6.0), ('Honey', 'food', 9.5), ('Biscuits', 'food', 3.0);
""")
query = """
SELECT name, price,
       ROUND(price - (SELECT AVG(price) FROM products), 2) AS above_average
FROM products
WHERE price > (SELECT AVG(price) FROM products)
ORDER BY price DESC
"""
print(db.execute("SELECT ROUND(AVG(price), 2) FROM products").fetchone())
print(pd.read_sql_query(query, db))
```

```text
(10.0,)
           name  price  above_average
0        Teapot   25.0           15.0
1  Coffee beans   12.0            2.0
```

## A subquery that returns a list: IN

A subquery that returns one column of many rows can be used with `IN`. Customers who placed an order above 100:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, amount REAL);
INSERT INTO customers VALUES (1, 'Ana'), (2, 'Bilal'), (3, 'Chen'), (4, 'Dana');
INSERT INTO orders VALUES (10, 1, 40), (11, 2, 125), (12, 1, 60), (13, 3, 120), (14, 2, 10);
""")
query = """
SELECT name FROM customers
WHERE id IN (SELECT customer_id FROM orders WHERE amount > 100)
ORDER BY name
"""
print(db.execute(query).fetchall())
```

```text
[('Bilal',), ('Chen',)]
```

## EXISTS and NOT EXISTS

`EXISTS (subquery)` is true when the subquery returns at least one row. The subquery can refer to the outer row, which makes it a **correlated subquery**: it is checked once for each outer row.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, amount REAL);
INSERT INTO customers VALUES (1, 'Ana'), (2, 'Bilal'), (3, 'Chen'), (4, 'Dana');
INSERT INTO orders VALUES (10, 1, 40), (11, 2, 125), (12, 1, 60), (13, 3, 120), (14, NULL, 10);
""")
no_orders = """
SELECT name FROM customers AS c
WHERE NOT EXISTS (SELECT 1 FROM orders AS o WHERE o.customer_id = c.id)
"""
with_not_in = "SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders)"
print("NOT EXISTS:", db.execute(no_orders).fetchall())
print("NOT IN:    ", db.execute(with_not_in).fetchall())
```

```text
NOT EXISTS: [('Dana',)]
NOT IN:     []
```

The two queries look equivalent, but `NOT IN` returned nothing. Order 14 has a NULL `customer_id`, and "4 is not in (1, 2, 1, 3, NULL)" is *unknown* (maybe the NULL is a 4), so no row passes. Prefer `NOT EXISTS` (or the `LEFT JOIN ... IS NULL` pattern from the joins page) when the column could contain NULL.

## Subqueries in FROM

A subquery can also act as a table in `FROM`. This is how you filter, join or summarise aggregated results. Here we first add up each customer's orders, then average those totals:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT, amount REAL);
INSERT INTO orders VALUES (10, 'Ana', 40), (11, 'Bilal', 125), (12, 'Ana', 60),
                          (13, 'Chen', 120), (14, 'Bilal', 10), (15, 'Ana', 30);
""")
query = """
SELECT ROUND(AVG(total), 2) AS avg_customer_total, MAX(total) AS best_customer_total
FROM (
    SELECT customer, SUM(amount) AS total
    FROM orders
    GROUP BY customer
) AS per_customer
"""
print(pd.read_sql_query(query, db))
```

```text
   avg_customer_total  best_customer_total
0              128.33                135.0
```

A subquery in `FROM` needs an alias (`per_customer`). This "aggregate, then aggregate again" pattern is common: you cannot write `AVG(SUM(amount))` directly.

## WITH: common table expressions

Nested subqueries quickly become hard to read, because you have to read them inside out. A **common table expression (CTE)** names a step with `WITH name AS (...)`, and later steps (and the final query) use it like a table. Queries then read top to bottom:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, amount REAL, day TEXT);
INSERT INTO customers VALUES (1, 'Ana', 'Lahore'), (2, 'Bilal', 'Karachi'), (3, 'Chen', 'Lahore');
INSERT INTO orders VALUES
  (10, 1, 40, '2026-01-03'), (11, 2, 125, '2026-01-05'), (12, 1, 60, '2026-02-02'),
  (13, 3, 120, '2026-02-07'), (14, 2, 10, '2026-02-20'), (15, 1, 30, '2026-03-01');
""")
query = """
WITH customer_totals AS (
    SELECT customer_id, COUNT(*) AS orders, SUM(amount) AS total
    FROM orders
    GROUP BY customer_id
),
city_totals AS (
    SELECT c.city, SUM(t.total) AS city_total
    FROM customer_totals AS t
    JOIN customers AS c ON c.id = t.customer_id
    GROUP BY c.city
)
SELECT c.name, c.city, t.orders, t.total,
       ROUND(100.0 * t.total / ct.city_total, 1) AS share_of_city
FROM customer_totals AS t
JOIN customers AS c ON c.id = t.customer_id
JOIN city_totals AS ct ON ct.city = c.city
ORDER BY c.city, t.total DESC
"""
print(pd.read_sql_query(query, db))
```

```text
    name     city  orders  total  share_of_city
0  Bilal  Karachi       2  135.0          100.0
1    Ana   Lahore       3  130.0           52.0
2   Chen   Lahore       1  120.0           48.0
```

Each CTE is one clear step: totals per customer, then totals per city, then the final report with each customer's share of their city. You can test a step on its own by running only its inner `SELECT`. Most analysts write every non-trivial query this way.

Note `100.0 * t.total / ct.city_total`: starting with `100.0` makes sure the division uses decimals.

## Common mistakes

- **A subquery that returns several rows where one value is expected** (`price > (SELECT price FROM ...)`): an error, or in SQLite, silently only the first row.
- **`NOT IN` with NULLs** in the list.
- **Forgetting the alias** for a subquery in `FROM`.
- **Deeply nested subqueries.** Rewrite them as CTEs.

## Summary

- A subquery is a query in brackets inside another query.
- A one-value subquery can be compared with each row; a one-column subquery works with `IN`.
- `EXISTS` / `NOT EXISTS` check whether matching rows exist, and handle NULL safely.
- A subquery in `FROM` acts as a table, useful for aggregating twice.
- `WITH name AS (...)` names steps so long queries read top to bottom.
