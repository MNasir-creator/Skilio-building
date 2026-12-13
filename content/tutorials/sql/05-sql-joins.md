---
title: Joining tables
summary: Why data is split across tables, primary and foreign keys, INNER JOIN and LEFT JOIN, finding rows with no match, joining three tables, and avoiding duplicated rows.
chapter: Combining tables
minutes: 13
quiz:
  - q: "Which join keeps every customer, even those without orders?"
    kind: single
    options: ["customers INNER JOIN orders", "customers LEFT JOIN orders", "orders INNER JOIN customers"]
    correct: [1]
    explain: "A LEFT JOIN keeps every row of the left table; missing matches get NULL in the right table's columns."
  - q: "How do you find customers who never ordered?"
    kind: single
    options: ["LEFT JOIN orders, then WHERE orders.id IS NULL", "INNER JOIN orders, then WHERE orders.id IS NULL", "WHERE customer_id = NULL"]
    correct: [0]
    explain: "After a LEFT JOIN, customers without a match have NULL in every orders column."
  - q: "What is a foreign key?"
    kind: single
    options: ["A column that refers to the primary key of another table", "A password for the database", "The first column of a table"]
    correct: [0]
    explain: "orders.customer_id is a foreign key: it holds a value from customers.id."
  - q: "A customer with 3 orders is joined to orders, and the result is summed by customer. Why can a SUM of customers.credit come out 3 times too big?"
    kind: single
    options: ["The join repeats the customer row once per order", "SUM is broken", "LEFT JOIN doubles numbers"]
    correct: [0]
    explain: "A join produces one row per matching pair, so customer columns are repeated for each order. Summarise before joining, or be careful what you sum."
---
Real databases split information across many tables. Customer names live in a `customers` table, orders in an `orders` table, products in a `products` table. This avoids repeating the same customer's address on every order and keeps data consistent. But most questions need several tables at once: "revenue per customer name", "which products were never ordered". A **join** combines tables by matching values. Joins are the most important skill that separates beginners from confident SQL users.

## Keys

Tables are linked by keys:

- A **primary key** uniquely identifies each row of a table, such as `customers.id`.
- A **foreign key** is a column that stores a primary key of another table, such as `orders.customer_id`, which says which customer placed the order.

```python
import sqlite3
import pandas as pd

SETUP = """
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, amount REAL);
INSERT INTO customers VALUES (1, 'Ana', 'Lahore'), (2, 'Bilal', 'Karachi'),
                             (3, 'Chen', 'Islamabad'), (4, 'Dana', 'Lahore');
INSERT INTO orders VALUES (10, 1, 40), (11, 2, 25), (12, 1, 60), (13, 3, 120), (14, 9, 15);
"""
db = sqlite3.connect(":memory:")
db.executescript(SETUP)
print(pd.read_sql_query("SELECT * FROM customers", db))
print(pd.read_sql_query("SELECT * FROM orders", db))
```

```text
   id   name       city
0   1    Ana     Lahore
1   2  Bilal    Karachi
2   3   Chen  Islamabad
3   4   Dana     Lahore
   id  customer_id  amount
0  10            1    40.0
1  11            2    25.0
2  12            1    60.0
3  13            3   120.0
4  14            9    15.0
```

Notice two realistic problems: Dana (id 4) has no orders, and order 14 refers to customer 9, who does not exist (perhaps the account was deleted). Different joins treat these cases differently.

## INNER JOIN

An **inner join** returns one row for every pair of rows that match the join condition. Rows with no match on the other side are left out.

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, amount REAL);
INSERT INTO customers VALUES (1, 'Ana', 'Lahore'), (2, 'Bilal', 'Karachi'),
                             (3, 'Chen', 'Islamabad'), (4, 'Dana', 'Lahore');
INSERT INTO orders VALUES (10, 1, 40), (11, 2, 25), (12, 1, 60), (13, 3, 120), (14, 9, 15);
""")
query = """
SELECT o.id AS order_id, c.name, c.city, o.amount
FROM orders AS o
INNER JOIN customers AS c ON c.id = o.customer_id
ORDER BY o.id
"""
print(pd.read_sql_query(query, db))
```

```text
   order_id   name       city  amount
0        10    Ana     Lahore    40.0
1        11  Bilal    Karachi    25.0
2        12    Ana     Lahore    60.0
3        13   Chen  Islamabad   120.0
```

- `ON c.id = o.customer_id` is the **join condition**: which rows belong together.
- `o` and `c` are **table aliases**. They keep queries short and make it clear which table each column comes from. When two tables have a column with the same name (both have `id`), you must say which one you mean.

Dana does not appear (she has no orders), and order 14 is missing (no customer 9). `JOIN` on its own means `INNER JOIN`.

## LEFT JOIN

A **left join** keeps **every row of the left table** (the one after `FROM`). Where there is no match, the columns from the right table are NULL.

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, amount REAL);
INSERT INTO customers VALUES (1, 'Ana', 'Lahore'), (2, 'Bilal', 'Karachi'),
                             (3, 'Chen', 'Islamabad'), (4, 'Dana', 'Lahore');
INSERT INTO orders VALUES (10, 1, 40), (11, 2, 25), (12, 1, 60), (13, 3, 120), (14, 9, 15);
""")
query = """
SELECT c.name, o.id AS order_id, o.amount
FROM customers AS c
LEFT JOIN orders AS o ON o.customer_id = c.id
ORDER BY c.name, o.id
"""
print(pd.read_sql_query(query, db))
```

```text
    name  order_id  amount
0    Ana      10.0    40.0
1    Ana      12.0    60.0
2  Bilal      11.0    25.0
3   Chen      13.0   120.0
4   Dana       NaN     NaN
```

Dana is now included with empty order columns. (Pandas prints the order ids as `10.0` because the column now contains a missing value, and Pandas stores missing values in a decimal column.) Ana appears twice because she has two orders: a join produces one row per matching pair.

A `RIGHT JOIN` keeps every row of the right table instead, and a `FULL OUTER JOIN` keeps every row of both. They are less common; you can usually swap the table order and use a `LEFT JOIN`.

## Finding rows with no match

"Customers who never ordered" and "orders whose customer is missing" are classic questions. Use a `LEFT JOIN` and keep only the rows where the right side is NULL:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, amount REAL);
INSERT INTO customers VALUES (1, 'Ana', 'Lahore'), (2, 'Bilal', 'Karachi'),
                             (3, 'Chen', 'Islamabad'), (4, 'Dana', 'Lahore');
INSERT INTO orders VALUES (10, 1, 40), (11, 2, 25), (12, 1, 60), (13, 3, 120), (14, 9, 15);
""")
never_ordered = """
SELECT c.name
FROM customers AS c
LEFT JOIN orders AS o ON o.customer_id = c.id
WHERE o.id IS NULL
"""
orphans = """
SELECT o.id, o.customer_id
FROM orders AS o
LEFT JOIN customers AS c ON c.id = o.customer_id
WHERE c.id IS NULL
"""
print(db.execute(never_ordered).fetchall())
print(db.execute(orphans).fetchall())
```

```text
[('Dana',)]
[(14, 9)]
```

This pattern is called an **anti-join**. Data scientists use the "orphans" version to check data quality before an analysis.

## Joining and summarising

Joins and `GROUP BY` work together. Revenue per customer, including customers with nothing:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, amount REAL);
INSERT INTO customers VALUES (1, 'Ana', 'Lahore'), (2, 'Bilal', 'Karachi'),
                             (3, 'Chen', 'Islamabad'), (4, 'Dana', 'Lahore');
INSERT INTO orders VALUES (10, 1, 40), (11, 2, 25), (12, 1, 60), (13, 3, 120), (14, 9, 15);
""")
query = """
SELECT c.name,
       COUNT(o.id)              AS orders,
       COALESCE(SUM(o.amount), 0) AS revenue
FROM customers AS c
LEFT JOIN orders AS o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY revenue DESC
"""
print(pd.read_sql_query(query, db))
```

```text
    name  orders  revenue
0   Chen       1    120.0
1    Ana       2    100.0
2  Bilal       1     25.0
3   Dana       0      0.0
```

Two details matter here. `COUNT(o.id)` (not `COUNT(*)`) gives 0 for Dana, because her `o.id` is NULL; `COUNT(*)` would count her one joined row and say 1. And `SUM` of nothing is NULL, so `COALESCE(..., 0)` shows 0 instead.

## Joining three tables

Chain joins to follow the links further. Here each order line belongs to an order and a product:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT);
CREATE TABLE order_lines (order_id INTEGER, product_id INTEGER, quantity INTEGER);
INSERT INTO products VALUES (1, 'Tea', 4.5), (2, 'Mug', 6.0), (3, 'Honey', 9.5);
INSERT INTO orders VALUES (100, 'Ana'), (101, 'Bilal');
INSERT INTO order_lines VALUES (100, 1, 2), (100, 2, 1), (101, 1, 4), (101, 3, 1);
""")
query = """
SELECT o.customer, p.name AS product, l.quantity, l.quantity * p.price AS line_total
FROM order_lines AS l
JOIN orders   AS o ON o.id = l.order_id
JOIN products AS p ON p.id = l.product_id
ORDER BY o.customer, p.name
"""
print(pd.read_sql_query(query, db))
```

```text
  customer product  quantity  line_total
0      Ana     Mug         1         6.0
1      Ana     Tea         2         9.0
2    Bilal   Honey         1         9.5
3    Bilal     Tea         4        18.0
```

## Watch out for row explosion

Because a join creates one row per matching pair, values from the "one" side are repeated for every match on the "many" side. If you then `SUM` a column from the "one" side, it is counted several times. A safe habit: **check the row count after every join**, and summarise the "many" table first (for example, total per customer) before joining it to other tables.

## Common mistakes

- **Forgetting the `ON` condition**, which pairs every row with every other row (a *cross join*): 1,000 × 1,000 = a million rows.
- **Using `INNER JOIN` when you need to keep unmatched rows.**
- **Filtering the right table in `WHERE` after a `LEFT JOIN`.** `WHERE o.amount > 50` removes the NULL rows and turns it back into an inner join; put such conditions in the `ON` clause instead.
- **`COUNT(*)` after a `LEFT JOIN`** counting empty matches as 1.
- **Summing repeated values** after a join.

## Summary

- Primary keys identify rows; foreign keys point to rows in other tables.
- `INNER JOIN` keeps only matching pairs; `LEFT JOIN` keeps every row of the left table.
- `LEFT JOIN ... WHERE right.id IS NULL` finds rows with no match.
- Combine joins with `GROUP BY`, using `COUNT(right.id)` and `COALESCE` for unmatched rows.
- Joins repeat rows on the "one" side; check row counts and summarise before joining when needed.
