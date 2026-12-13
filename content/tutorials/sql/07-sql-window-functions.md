---
title: Window functions
summary: Calculations across related rows without collapsing them - ranking with ROW_NUMBER and RANK, running totals, moving averages, and comparing with the previous row using LAG.
chapter: Analysis patterns
minutes: 13
quiz:
  - q: "What is the main difference between GROUP BY and a window function?"
    kind: single
    options: ["A window function keeps every row and adds a calculated column", "Window functions are only for dates", "There is none"]
    correct: [0]
    explain: "GROUP BY returns one row per group; a window function returns all rows, each with a value computed over its window."
  - q: "Scores are 90, 85, 85, 80. What ranks does RANK() give (highest first)?"
    kind: single
    options: ["1, 2, 2, 4", "1, 2, 2, 3", "1, 2, 3, 4"]
    correct: [0]
    explain: "RANK gives ties the same rank and then skips. DENSE_RANK would give 1, 2, 2, 3, and ROW_NUMBER 1, 2, 3, 4."
  - q: "What does PARTITION BY do in a window function?"
    kind: single
    options: ["Restarts the calculation for each group", "Sorts the final result", "Deletes duplicate rows"]
    correct: [0]
    explain: "PARTITION BY splits rows into groups, and the window function is calculated separately inside each group."
  - q: "Which function gives the value from the previous row?"
    kind: single
    options: ["LAG", "LEAD", "FIRST"]
    correct: [0]
    explain: "LAG looks back at an earlier row; LEAD looks ahead."
---
`GROUP BY` collapses rows: many orders become one row per customer. Often you want to keep every row **and** add a value calculated from related rows: the rank of each product within its category, a running total of sales day by day, the change from last month. **Window functions** do exactly that. They are one of the most powerful tools in SQL and a favourite topic in data job interviews.

## The OVER clause

A window function is an ordinary function followed by `OVER (...)`. The brackets describe the **window**: which rows the calculation looks at.

- `PARTITION BY col` splits rows into groups; the calculation restarts in each group.
- `ORDER BY col` sets the order inside each group, which matters for ranks and running totals.

Compare `GROUP BY` with a window version of the same total:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE sales (city TEXT, rep TEXT, amount REAL);
INSERT INTO sales VALUES
  ('Lahore', 'Ana', 300), ('Lahore', 'Eli', 450), ('Lahore', 'Gul', 450),
  ('Karachi', 'Bilal', 200), ('Karachi', 'Dana', 380);
""")
print(pd.read_sql_query("SELECT city, SUM(amount) AS city_total FROM sales GROUP BY city", db))
query = """
SELECT city, rep, amount,
       SUM(amount) OVER (PARTITION BY city) AS city_total,
       ROUND(100.0 * amount / SUM(amount) OVER (PARTITION BY city), 1) AS pct_of_city
FROM sales
ORDER BY city, amount DESC
"""
print(pd.read_sql_query(query, db))
```

```text
      city  city_total
0  Karachi       580.0
1   Lahore      1200.0
      city    rep  amount  city_total  pct_of_city
0  Karachi   Dana   380.0       580.0         65.5
1  Karachi  Bilal   200.0       580.0         34.5
2   Lahore    Eli   450.0      1200.0         37.5
3   Lahore    Gul   450.0      1200.0         37.5
4   Lahore    Ana   300.0      1200.0         25.0
```

The window version keeps all five rows, and each row knows its city's total, so you can compute each rep's share in the same query.

## Ranking: ROW_NUMBER, RANK and DENSE_RANK

Three functions number rows in order. They differ only in how they treat ties:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE sales (city TEXT, rep TEXT, amount REAL);
INSERT INTO sales VALUES
  ('Lahore', 'Ana', 300), ('Lahore', 'Eli', 450), ('Lahore', 'Gul', 450),
  ('Karachi', 'Bilal', 200), ('Karachi', 'Dana', 380);
""")
query = """
SELECT city, rep, amount,
       ROW_NUMBER() OVER (PARTITION BY city ORDER BY amount DESC, rep) AS row_number,
       RANK()       OVER (PARTITION BY city ORDER BY amount DESC)      AS rank,
       DENSE_RANK() OVER (PARTITION BY city ORDER BY amount DESC)      AS dense_rank
FROM sales
ORDER BY city, amount DESC, rep
"""
print(pd.read_sql_query(query, db))
```

```text
      city    rep  amount  row_number  rank  dense_rank
0  Karachi   Dana   380.0           1     1           1
1  Karachi  Bilal   200.0           2     2           2
2   Lahore    Eli   450.0           1     1           1
3   Lahore    Gul   450.0           2     1           1
4   Lahore    Ana   300.0           3     3           2
```

- `ROW_NUMBER` always gives 1, 2, 3, ... (ties are broken by the extra `rep` column so the result is repeatable).
- `RANK` gives ties the same number and then skips: 1, 1, 3.
- `DENSE_RANK` gives ties the same number without gaps: 1, 1, 2.

## Top N per group

"The best-selling product in each category" or "each customer's most recent order" are classic problems. Rank inside each group in a CTE, then keep rank 1:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER, customer TEXT, day TEXT, amount REAL);
INSERT INTO orders VALUES
  (1, 'Ana', '2026-01-03', 40), (2, 'Bilal', '2026-01-04', 25), (3, 'Ana', '2026-02-11', 60),
  (4, 'Chen', '2026-02-12', 120), (5, 'Bilal', '2026-03-01', 70), (6, 'Ana', '2026-03-05', 30);
""")
query = """
WITH ranked AS (
    SELECT customer, day, amount,
           ROW_NUMBER() OVER (PARTITION BY customer ORDER BY day DESC) AS n
    FROM orders
)
SELECT customer, day AS last_order, amount
FROM ranked
WHERE n = 1
ORDER BY customer
"""
print(pd.read_sql_query(query, db))
```

```text
  customer  last_order  amount
0      Ana  2026-03-05    30.0
1    Bilal  2026-03-01    70.0
2     Chen  2026-02-12   120.0
```

You cannot write `WHERE ROW_NUMBER() ... = 1` directly, because window functions are calculated after `WHERE`. The CTE is the standard way around that.

## Running totals and moving averages

With `ORDER BY` inside `OVER`, `SUM` becomes a **running total**: each row adds up everything up to and including itself. A **frame** such as `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` limits the window to the last few rows, which gives a moving average:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE daily (day TEXT, revenue REAL);
INSERT INTO daily VALUES
  ('2026-03-01', 100), ('2026-03-02', 140), ('2026-03-03', 90),
  ('2026-03-04', 160), ('2026-03-05', 130), ('2026-03-06', 200);
""")
query = """
SELECT day, revenue,
       SUM(revenue) OVER (ORDER BY day) AS running_total,
       ROUND(AVG(revenue) OVER (
           ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 1) AS avg_3_days
FROM daily
ORDER BY day
"""
print(pd.read_sql_query(query, db))
```

```text
          day  revenue  running_total  avg_3_days
0  2026-03-01    100.0          100.0       100.0
1  2026-03-02    140.0          240.0       120.0
2  2026-03-03     90.0          330.0       110.0
3  2026-03-04    160.0          490.0       130.0
4  2026-03-05    130.0          620.0       126.7
5  2026-03-06    200.0          820.0       163.3
```

The first two moving averages use fewer than three days, because no earlier rows exist yet.

## Comparing with the previous row: LAG and LEAD

`LAG(col)` returns the value of `col` from the previous row in the window, and `LEAD(col)` from the next one. They make period-over-period comparisons easy:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE monthly (month TEXT, revenue REAL);
INSERT INTO monthly VALUES ('2026-01', 1200), ('2026-02', 1350), ('2026-03', 1290), ('2026-04', 1600);
""")
query = """
SELECT month, revenue,
       LAG(revenue) OVER (ORDER BY month) AS previous,
       revenue - LAG(revenue) OVER (ORDER BY month) AS change,
       ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month))
             / LAG(revenue) OVER (ORDER BY month), 1) AS growth_pct
FROM monthly
ORDER BY month
"""
print(pd.read_sql_query(query, db))
```

```text
     month  revenue  previous  change  growth_pct
0  2026-01   1200.0       NaN     NaN         NaN
1  2026-02   1350.0    1200.0   150.0        12.5
2  2026-03   1290.0    1350.0   -60.0        -4.4
3  2026-04   1600.0    1290.0   310.0        24.0
```

The first month has no previous row, so `LAG` returns NULL (shown as `NaN`), and so does every calculation that uses it.

Window functions were added to SQLite in version 3.25 (2018) and exist in all major databases, so these queries work almost unchanged in PostgreSQL, MySQL 8, SQL Server, BigQuery and Snowflake.

## Common mistakes

- **Filtering on a window function in `WHERE`.** Compute it in a CTE or subquery first.
- **Forgetting `ORDER BY` inside `OVER`** for ranks, running totals or `LAG`; the order would be undefined.
- **Using `ROW_NUMBER` when ties should share a place.** Choose between `ROW_NUMBER`, `RANK` and `DENSE_RANK` on purpose.
- **Missing `PARTITION BY`** so a "per customer" calculation runs over everyone.

## Summary

- A window function adds a value calculated over related rows, without collapsing them.
- `OVER (PARTITION BY ... ORDER BY ...)` defines the groups and their order.
- `ROW_NUMBER`, `RANK` and `DENSE_RANK` differ in how they handle ties.
- Top-N per group: rank in a CTE, then filter on the rank.
- `SUM(...) OVER (ORDER BY ...)` gives running totals; a `ROWS BETWEEN` frame gives moving averages.
- `LAG` and `LEAD` compare a row with the previous or next one.
