---
title: Summarising with GROUP BY
summary: COUNT, SUM, AVG, MIN and MAX; one summary row per group with GROUP BY; filtering groups with HAVING; and counting several things at once with CASE.
chapter: Summarising data
minutes: 12
quiz:
  - q: "What is the difference between WHERE and HAVING?"
    kind: single
    options: ["WHERE filters rows before grouping; HAVING filters groups after", "They are the same", "HAVING is faster"]
    correct: [0]
    explain: "WHERE removes rows before they are grouped. HAVING removes whole groups, using aggregate values such as SUM(amount)."
  - q: "A column has values 10, NULL and 20. What is AVG of that column?"
    kind: single
    options: ["10", "15", "NULL"]
    correct: [1]
    explain: "Aggregate functions skip NULL, so the average is (10 + 20) / 2 = 15."
  - q: "What is the difference between COUNT(*) and COUNT(coupon)?"
    kind: single
    options: ["COUNT(*) counts rows; COUNT(coupon) counts rows where coupon is not NULL", "None", "COUNT(coupon) counts different coupons"]
    correct: [0]
    explain: "COUNT(column) skips NULL values. For different values you need COUNT(DISTINCT coupon)."
  - q: "Which columns may appear in SELECT together with GROUP BY city?"
    kind: single
    options: ["city and aggregates such as SUM(amount)", "Any column", "Only aggregates"]
    correct: [0]
    explain: "Each result row is one city, so other columns must be summarised with an aggregate function."
---
Most reports are summaries: revenue per month, orders per city, average rating per product. In SQL, **aggregate functions** turn many rows into one number, and **`GROUP BY`** produces one summary row for each group. This page covers both, plus `HAVING` to filter groups and a very common trick for counting several things in one query. If you know Pandas, this is the same idea as `groupby(...).agg(...)`.

The examples use an `orders` table with a few months of data:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER, city TEXT, channel TEXT, amount REAL, month TEXT, coupon TEXT);
INSERT INTO orders VALUES
  (1, 'Lahore', 'web', 40, '2026-01', NULL),   (2, 'Karachi', 'app', 25, '2026-01', 'NEW10'),
  (3, 'Lahore', 'app', 120, '2026-01', NULL),  (4, 'Lahore', 'web', 60, '2026-02', 'NEW10'),
  (5, 'Karachi', 'web', 15, '2026-02', NULL),  (6, 'Islamabad', 'app', 95, '2026-02', NULL),
  (7, 'Karachi', 'app', 70, '2026-03', 'SPRING'), (8, 'Lahore', 'web', 30, '2026-03', NULL);
""")
print(pd.read_sql_query("SELECT * FROM orders", db))
```

```text
   id       city channel  amount    month  coupon
0   1     Lahore     web    40.0  2026-01     NaN
1   2    Karachi     app    25.0  2026-01   NEW10
2   3     Lahore     app   120.0  2026-01     NaN
3   4     Lahore     web    60.0  2026-02   NEW10
4   5    Karachi     web    15.0  2026-02     NaN
5   6  Islamabad     app    95.0  2026-02     NaN
6   7    Karachi     app    70.0  2026-03  SPRING
7   8     Lahore     web    30.0  2026-03     NaN
```

## Aggregate functions

The five classic aggregates are `COUNT`, `SUM`, `AVG`, `MIN` and `MAX`. Without `GROUP BY`, they summarise the whole table (or the rows left after `WHERE`) into a single row:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER, city TEXT, channel TEXT, amount REAL, month TEXT, coupon TEXT);
INSERT INTO orders VALUES
  (1, 'Lahore', 'web', 40, '2026-01', NULL), (2, 'Karachi', 'app', 25, '2026-01', 'NEW10'),
  (3, 'Lahore', 'app', 120, '2026-01', NULL), (4, 'Lahore', 'web', 60, '2026-02', 'NEW10'),
  (5, 'Karachi', 'web', 15, '2026-02', NULL), (6, 'Islamabad', 'app', 95, '2026-02', NULL),
  (7, 'Karachi', 'app', 70, '2026-03', 'SPRING'), (8, 'Lahore', 'web', 30, '2026-03', NULL);
""")
query = """
SELECT COUNT(*)               AS orders,
       COUNT(coupon)          AS with_coupon,
       COUNT(DISTINCT coupon) AS coupon_codes,
       SUM(amount)            AS revenue,
       ROUND(AVG(amount), 2)  AS avg_order,
       MIN(amount)            AS smallest,
       MAX(amount)            AS largest
FROM orders
"""
print(pd.read_sql_query(query, db).T)
```

```text
                   0
orders          8.00
with_coupon     3.00
coupon_codes    2.00
revenue       455.00
avg_order      56.88
smallest       15.00
largest       120.00
```

(The `.T` at the end only turns the one-row result sideways so it is easier to read.)

Aggregates **skip NULL** values. `COUNT(*)` counts rows, while `COUNT(coupon)` counts only rows where a coupon was used. Be careful with `AVG` on columns with NULLs: missing values are left out, not treated as zero.

## GROUP BY

`GROUP BY column` splits the rows into groups with the same value, and the aggregates are calculated **per group**. The result has one row per group:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER, city TEXT, channel TEXT, amount REAL, month TEXT, coupon TEXT);
INSERT INTO orders VALUES
  (1, 'Lahore', 'web', 40, '2026-01', NULL), (2, 'Karachi', 'app', 25, '2026-01', 'NEW10'),
  (3, 'Lahore', 'app', 120, '2026-01', NULL), (4, 'Lahore', 'web', 60, '2026-02', 'NEW10'),
  (5, 'Karachi', 'web', 15, '2026-02', NULL), (6, 'Islamabad', 'app', 95, '2026-02', NULL),
  (7, 'Karachi', 'app', 70, '2026-03', 'SPRING'), (8, 'Lahore', 'web', 30, '2026-03', NULL);
""")
query = """
SELECT city, COUNT(*) AS orders, SUM(amount) AS revenue
FROM orders
GROUP BY city
ORDER BY revenue DESC
"""
print(pd.read_sql_query(query, db))
```

```text
        city  orders  revenue
0     Lahore       4    250.0
1    Karachi       3    110.0
2  Islamabad       1     95.0
```

**The golden rule of GROUP BY:** every column in `SELECT` must either be in the `GROUP BY` list or be inside an aggregate function. Each result row stands for a whole group, so a plain column such as `channel` would be ambiguous (Lahore has both web and app orders). PostgreSQL and most databases reject such a query; SQLite quietly picks a value from one of the rows, which hides the bug.

## Grouping by several columns

Group by more than one column to get one row per combination:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER, city TEXT, channel TEXT, amount REAL, month TEXT, coupon TEXT);
INSERT INTO orders VALUES
  (1, 'Lahore', 'web', 40, '2026-01', NULL), (2, 'Karachi', 'app', 25, '2026-01', 'NEW10'),
  (3, 'Lahore', 'app', 120, '2026-01', NULL), (4, 'Lahore', 'web', 60, '2026-02', 'NEW10'),
  (5, 'Karachi', 'web', 15, '2026-02', NULL), (6, 'Islamabad', 'app', 95, '2026-02', NULL),
  (7, 'Karachi', 'app', 70, '2026-03', 'SPRING'), (8, 'Lahore', 'web', 30, '2026-03', NULL);
""")
query = """
SELECT month, channel, COUNT(*) AS orders, SUM(amount) AS revenue
FROM orders
GROUP BY month, channel
ORDER BY month, channel
"""
print(pd.read_sql_query(query, db))
```

```text
     month channel  orders  revenue
0  2026-01     app       2    145.0
1  2026-01     web       1     40.0
2  2026-02     app       1     95.0
3  2026-02     web       2     75.0
4  2026-03     app       1     70.0
5  2026-03     web       1     30.0
```

## WHERE versus HAVING

There are two places to filter in a summary query:

- **`WHERE`** filters **rows before** grouping. It cannot use aggregates.
- **`HAVING`** filters **groups after** grouping. It is where conditions on `SUM`, `COUNT` and friends go.

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER, city TEXT, channel TEXT, amount REAL, month TEXT, coupon TEXT);
INSERT INTO orders VALUES
  (1, 'Lahore', 'web', 40, '2026-01', NULL), (2, 'Karachi', 'app', 25, '2026-01', 'NEW10'),
  (3, 'Lahore', 'app', 120, '2026-01', NULL), (4, 'Lahore', 'web', 60, '2026-02', 'NEW10'),
  (5, 'Karachi', 'web', 15, '2026-02', NULL), (6, 'Islamabad', 'app', 95, '2026-02', NULL),
  (7, 'Karachi', 'app', 70, '2026-03', 'SPRING'), (8, 'Lahore', 'web', 30, '2026-03', NULL);
""")
query = """
SELECT city, COUNT(*) AS orders, SUM(amount) AS revenue
FROM orders
WHERE amount >= 20          -- ignore tiny orders
GROUP BY city
HAVING COUNT(*) >= 2        -- only cities with at least two such orders
ORDER BY revenue DESC
"""
print(pd.read_sql_query(query, db))
```

```text
      city  orders  revenue
0   Lahore       4    250.0
1  Karachi       2     95.0
```

Karachi's 15-dollar order was removed by `WHERE` before grouping; Islamabad was removed by `HAVING` because it had only one order left.

## Counting several things at once

A very common trick combines `SUM` with `CASE`: for each row, the `CASE` gives 1 if the row should be counted and 0 otherwise, and `SUM` adds up the ones. This builds a whole report in one query:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER, city TEXT, channel TEXT, amount REAL, month TEXT, coupon TEXT);
INSERT INTO orders VALUES
  (1, 'Lahore', 'web', 40, '2026-01', NULL), (2, 'Karachi', 'app', 25, '2026-01', 'NEW10'),
  (3, 'Lahore', 'app', 120, '2026-01', NULL), (4, 'Lahore', 'web', 60, '2026-02', 'NEW10'),
  (5, 'Karachi', 'web', 15, '2026-02', NULL), (6, 'Islamabad', 'app', 95, '2026-02', NULL),
  (7, 'Karachi', 'app', 70, '2026-03', 'SPRING'), (8, 'Lahore', 'web', 30, '2026-03', NULL);
""")
query = """
SELECT month,
       COUNT(*)                                               AS orders,
       SUM(CASE WHEN channel = 'app' THEN 1 ELSE 0 END)       AS app_orders,
       SUM(CASE WHEN coupon IS NOT NULL THEN amount ELSE 0 END) AS coupon_revenue,
       ROUND(AVG(CASE WHEN channel = 'web' THEN amount END), 1) AS avg_web_order
FROM orders
GROUP BY month
ORDER BY month
"""
print(pd.read_sql_query(query, db))
```

```text
     month  orders  app_orders  coupon_revenue  avg_web_order
0  2026-01       3           2            25.0           40.0
1  2026-02       3           1            60.0           37.5
2  2026-03       2           1            70.0           30.0
```

In the last column, `CASE` without `ELSE` gives NULL for app orders, and `AVG` skips NULLs, so it averages only the web orders.

## Common mistakes

- **Selecting a column that is neither grouped nor aggregated.**
- **Putting aggregate conditions in `WHERE`** (`WHERE SUM(amount) > 100` is an error); use `HAVING`.
- **Treating NULL as zero.** `AVG` and `COUNT(column)` skip NULLs.
- **Forgetting `ORDER BY`.** Grouped results also come back in no guaranteed order.

## Summary

- `COUNT`, `SUM`, `AVG`, `MIN` and `MAX` summarise many rows; they skip NULL.
- `GROUP BY` gives one result row per group (or per combination of several columns).
- Every selected column must be grouped or aggregated.
- `WHERE` filters rows before grouping; `HAVING` filters groups after.
- `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` counts several conditions in one query.
