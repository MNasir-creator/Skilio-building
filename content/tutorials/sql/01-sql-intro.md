---
title: SQL introduction
summary: What databases and SQL are, why data scientists need SQL, tables, rows and columns, and running your first query on SQLite from Python.
chapter: Getting started
minutes: 10
quiz:
  - q: "What does SQL stand for?"
    kind: single
    options: ["Structured Query Language", "Simple Question Logic", "Sequential Query List"]
    correct: [0]
    explain: "SQL is the Structured Query Language, used to ask questions of relational databases."
  - q: "In a database table, what is one row?"
    kind: single
    options: ["One record, such as one order", "One kind of information, such as the price", "The whole database"]
    correct: [0]
    explain: "Each row is one record. Each column is one attribute of every record."
  - q: "What does SELECT * FROM orders return?"
    kind: single
    options: ["Every column of every row in orders", "Only the first row", "The number of rows"]
    correct: [0]
    explain: "* means all columns, and without a WHERE clause every row is returned."
  - q: "Why does this course use SQLite?"
    kind: multiple
    options: ["It is built into Python", "It needs no server", "It uses standard SQL that carries over to other databases"]
    correct: [0, 1, 2]
    explain: "SQLite ships with Python and runs in memory, and the SQL you learn works almost unchanged in PostgreSQL, MySQL and others."
---
Most of the world's business data lives in **databases**: orders, customers, payments, stock levels, website events. To get that data out, you write **SQL** (Structured Query Language), a short, readable language for asking questions such as "total sales per city last month" or "customers who have not ordered in 90 days". SQL is one of the most requested skills in data job adverts, often more than Python, because it is the door to the data. This course teaches the SQL you will use every day as an analyst or data scientist.

## Databases, tables, rows and columns

A **relational database** stores data in **tables**. A table looks like a spreadsheet:

- each **column** is one kind of information, with a name and a type (`city`, text; `amount`, a number),
- each **row** is one record (one order, one customer).

Tables are connected through shared values. An `orders` table can store a `customer_id`, which matches the `id` in a `customers` table. You will join tables like that later in the course.

| id | customer | city | amount |
| --- | --- | --- | --- |
| 1 | Ana | Lahore | 40 |
| 2 | Bilal | Karachi | 25 |
| 3 | Ana | Lahore | 60 |

## SQLite: a database inside Python

Real companies run database servers such as PostgreSQL, MySQL, SQL Server or cloud warehouses like BigQuery and Snowflake. To practise, we use **SQLite**, a complete database engine that is built into Python (the `sqlite3` module). It needs no installation and can keep a whole database in memory. The SQL you learn here works almost the same everywhere; where databases differ, the course will say so.

Every example follows the same pattern: create a database in memory, create a table, insert a few rows, run a query.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER, customer TEXT, city TEXT, amount REAL);
INSERT INTO orders VALUES
  (1, 'Ana', 'Lahore', 40),
  (2, 'Bilal', 'Karachi', 25),
  (3, 'Ana', 'Lahore', 60);
""")

for row in db.execute("SELECT * FROM orders"):
    print(row)
```

```text
(1, 'Ana', 'Lahore', 40.0)
(2, 'Bilal', 'Karachi', 25.0)
(3, 'Ana', 'Lahore', 60.0)
```

- `sqlite3.connect(":memory:")` opens a brand-new, empty database that lives only while the program runs.
- `executescript` runs several SQL statements at once; here it creates the table and inserts three rows.
- `db.execute(query)` runs one query, and looping over the result gives each row as a Python tuple.

## Your first SELECT

The most important SQL statement is `SELECT`. Its simplest form is:

```
SELECT columns FROM table;
```

`*` means "all columns". Usually you list only the columns you need, separated by commas:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER, customer TEXT, city TEXT, amount REAL);
INSERT INTO orders VALUES
  (1, 'Ana', 'Lahore', 40), (2, 'Bilal', 'Karachi', 25), (3, 'Ana', 'Lahore', 60);
""")

for row in db.execute("SELECT customer, amount FROM orders"):
    print(row)

print(db.execute("SELECT COUNT(*) FROM orders").fetchone())
```

```text
('Ana', 40.0)
('Bilal', 25.0)
('Ana', 60.0)
(3,)
```

`fetchone()` returns just the first row of the result; here it is a tuple with the number of rows. `fetchall()` returns all rows as a list.

## How SQL is written

A few conventions make SQL easy to read:

- **Keywords in capitals** (`SELECT`, `FROM`, `WHERE`) and names in lower case. SQL itself does not care about the case of keywords, but people do.
- **Text values in single quotes**: `'Lahore'`. Double quotes are for names in many databases, so avoid them for text.
- **One clause per line** for longer queries.
- A statement ends with a semicolon `;`. In Python's `execute` it is optional.
- Comments start with `--`.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER, customer TEXT, city TEXT, amount REAL);
INSERT INTO orders VALUES
  (1, 'Ana', 'Lahore', 40), (2, 'Bilal', 'Karachi', 25), (3, 'Ana', 'Lahore', 60);
""")

query = """
SELECT customer,
       amount        -- the order value in dollars
FROM orders
WHERE city = 'Lahore'
"""
print(db.execute(query).fetchall())
```

```text
[('Ana', 40.0), ('Ana', 60.0)]
```

The `WHERE` line keeps only some rows. It is the subject of the next page.

## Column types

When you create a table, each column gets a type. The common ones:

| Type | Holds | Example |
| --- | --- | --- |
| `INTEGER` | whole numbers | `42` |
| `REAL` (or `NUMERIC`, `DECIMAL`) | numbers with decimals | `19.99` |
| `TEXT` (or `VARCHAR`) | text | `'Lahore'` |
| `DATE` / `TIMESTAMP` | dates and times | `'2026-03-15'` |
| `BOOLEAN` | true or false | `TRUE` |

SQLite is relaxed about types and stores dates as text, which still sorts correctly in the `YYYY-MM-DD` format. Server databases such as PostgreSQL check types strictly and have real date types. Always write dates as `YYYY-MM-DD`.

## Getting results into Pandas

As a data scientist you will often run a query and continue in Pandas. `pd.read_sql_query` returns the result as a DataFrame, with the column names filled in:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER, customer TEXT, city TEXT, amount REAL);
INSERT INTO orders VALUES
  (1, 'Ana', 'Lahore', 40), (2, 'Bilal', 'Karachi', 25), (3, 'Ana', 'Lahore', 60);
""")
print(pd.read_sql_query("SELECT * FROM orders", db))
```

```text
   id customer     city  amount
0   1      Ana   Lahore    40.0
1   2    Bilal  Karachi    25.0
2   3      Ana   Lahore    60.0
```

From the next page on, most examples print results this way because tables are easier to read than tuples. The last page of the course covers SQL and Pandas together in depth.

## Common mistakes

- **Text in double quotes.** Write `'Lahore'`, not `"Lahore"`, inside SQL.
- **Selecting `*` from huge tables.** In real databases, ask for the columns you need; tables can have billions of rows.
- **Forgetting that `:memory:` disappears** when the program ends. To keep a database, connect to a file name such as `"shop.db"`.
- **Expecting SQLite to check types.** It accepts text in a number column; server databases will not.

## Summary

- Databases store data in tables of rows (records) and columns (attributes).
- SQL asks questions of databases; `SELECT columns FROM table` is the core statement.
- Python's built-in `sqlite3` gives you a real database in memory for practice.
- Write keywords in capitals, text in single quotes and dates as `YYYY-MM-DD`.
- `pd.read_sql_query` turns any query result into a DataFrame.
