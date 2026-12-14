---
title: SQL and Pandas together
summary: Load query results into DataFrames, pass values safely with parameters (and avoid SQL injection), save DataFrames as tables, and decide what to do in SQL and what in Pandas.
chapter: Analysis patterns
minutes: 11
quiz:
  - q: "Why should you never build SQL by pasting user input into the query text?"
    kind: single
    options: ["It allows SQL injection, where input changes the query", "It is slower to type", "Pandas does not allow it"]
    correct: [0]
    explain: "Text such as ' OR 1=1 -- can rewrite the query. Parameters send values separately from the SQL."
  - q: "How do you pass a value safely to sqlite3?"
    kind: single
    options: ["db.execute('SELECT * FROM t WHERE city = ?', (city,))", "db.execute(f\"SELECT * FROM t WHERE city = '{city}'\")", "db.execute('SELECT * FROM t WHERE city = ' + city)"]
    correct: [0]
    explain: "The ? placeholder with a separate tuple of values is a parameterised query."
  - q: "Which job is usually best done in the database with SQL?"
    kind: single
    options: ["Filtering and summarising a 500-million-row table", "Drawing a chart", "Training a scikit-learn model"]
    correct: [0]
    explain: "Let the database reduce huge data first; bring only the result into Pandas."
  - q: "What does DataFrame.to_sql do?"
    kind: single
    options: ["Writes the DataFrame into a database table", "Prints the SQL to create the DataFrame", "Converts SQL to Python"]
    correct: [0]
    explain: "to_sql creates (or appends to) a table with the DataFrame's rows."
---
In real data work, SQL and Pandas are partners. SQL pulls exactly the data you need out of a big database; Pandas then reshapes it, explores it, draws it and feeds it to models. This page shows how they connect, how to pass values into queries **safely**, how to save results back to a database, and a practical guide for deciding which tool should do which job.

## Query results as DataFrames

`pd.read_sql_query(query, connection)` runs a query and returns a DataFrame with proper column names. Pass `parse_dates` to turn date text into real dates on the way in:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER, city TEXT, amount REAL, day TEXT);
INSERT INTO orders VALUES
  (1, 'Lahore', 40, '2026-01-03'), (2, 'Karachi', 25, '2026-01-04'),
  (3, 'Lahore', 120, '2026-02-04'), (4, 'Karachi', 60, '2026-02-09');
""")
df = pd.read_sql_query("SELECT * FROM orders", db, parse_dates=["day"])
print(df.dtypes)
print(df.groupby(df["day"].dt.month)["amount"].sum())
```

```text
id                 int64
city                 str
amount           float64
day       datetime64[us]
dtype: object
day
1     65.0
2    180.0
Name: amount, dtype: float64
```

The same function works with PostgreSQL, MySQL and other databases through a SQLAlchemy connection; only the connection line changes.

## Passing values safely: parameters

Often a query depends on a value: a city chosen in a dashboard, a date range, a customer id. It is tempting to paste the value into the query text with an f-string. **Do not.** If the value comes from a user, they can type text that changes the query itself. This is called **SQL injection**, and it is one of the most common security holes on the web.

```python-error
city = "x' OR '1'='1"
query = f"SELECT * FROM orders WHERE city = '{city}'"
print(query)
# SELECT * FROM orders WHERE city = 'x' OR '1'='1'   <- returns every row!
```

The fix is a **parameterised query**: put a placeholder (`?` in sqlite3) in the SQL and pass the values separately. The database treats them strictly as values, never as SQL:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER, city TEXT, amount REAL, day TEXT);
INSERT INTO orders VALUES
  (1, 'Lahore', 40, '2026-01-03'), (2, 'Karachi', 25, '2026-01-04'),
  (3, 'Lahore', 120, '2026-02-04'), (4, 'Karachi', 60, '2026-02-09');
""")
attack = "x' OR '1'='1"
print(db.execute("SELECT id FROM orders WHERE city = ?", (attack,)).fetchall())

query = "SELECT id, amount FROM orders WHERE city = ? AND day >= ?"
print(pd.read_sql_query(query, db, params=("Lahore", "2026-02-01")))
```

```text
[]
   id  amount
0   3   120.0
```

The attack text is simply searched for as a city name, and nothing matches. Parameters are also faster when a query runs many times, and they handle quotes in names such as "O'Brien" correctly. Different libraries use different placeholders (`?`, `%s`, `:name`), but the rule is always the same: **values go in parameters, never in the SQL text**.

## Inserting many rows

`executemany` runs one parameterised statement for a whole list of rows:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE ratings (product TEXT, stars INTEGER)")
rows = [("Tea", 5), ("Mug", 4), ("Tea", 4), ("Honey", 2)]
db.executemany("INSERT INTO ratings VALUES (?, ?)", rows)
db.commit()
print(db.execute("SELECT product, AVG(stars) FROM ratings GROUP BY product ORDER BY product").fetchall())
```

```text
[('Honey', 2.0), ('Mug', 4.0), ('Tea', 4.5)]
```

`db.commit()` saves the changes. For a file database, changes that are not committed are lost when the connection closes.

## Saving a DataFrame as a table

`DataFrame.to_sql` writes a DataFrame into a table, creating it if needed. This is a quick way to load a CSV file into a database, or to save cleaned data for others to query:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
targets = pd.DataFrame({"city": ["Lahore", "Karachi", "Islamabad"], "target": [150, 100, 80]})
targets.to_sql("targets", db, index=False, if_exists="replace")

db.executescript("""
CREATE TABLE orders (id INTEGER, city TEXT, amount REAL);
INSERT INTO orders VALUES (1, 'Lahore', 40), (2, 'Karachi', 25), (3, 'Lahore', 120), (4, 'Karachi', 60);
""")
query = """
SELECT t.city, t.target, COALESCE(SUM(o.amount), 0) AS actual,
       COALESCE(SUM(o.amount), 0) >= t.target AS met
FROM targets AS t
LEFT JOIN orders AS o ON o.city = t.city
GROUP BY t.city, t.target
ORDER BY t.city
"""
print(pd.read_sql_query(query, db))
```

```text
        city  target  actual  met
0  Islamabad      80     0.0    0
1    Karachi     100    85.0    0
2     Lahore     150   160.0    1
```

- `index=False` leaves out the DataFrame's row numbers.
- `if_exists="replace"` drops and recreates the table; `"append"` adds rows; the default `"fail"` raises an error if it exists.

SQLite has no true/false type, so the `met` column comes back as 1 and 0.

## SQL or Pandas?

Both can filter, join, group and sort. A practical guide:

| Do it in SQL | Do it in Pandas |
| --- | --- |
| Filtering and aggregating very large tables | Exploring a result interactively |
| Joining tables that live in the database | Reshaping (pivot, melt) and string cleaning |
| Work that runs every day in a data pipeline | Charts, statistics and machine learning |
| Anything other people query too (shared logic) | Quick one-off experiments on small data |

The guiding idea: **move the computation to the data, not the data to the computation.** A database can summarise a billion rows down to 365 daily totals in seconds. Downloading the billion rows into Pandas would be slow or impossible on a laptop. So let SQL reduce the data, then switch to Pandas for the rest.

## Common mistakes

- **Building queries with f-strings or `+`** around user input. Always use parameters.
- **Forgetting `commit()`** after inserts or updates to a file database.
- **Pulling whole tables into Pandas** and filtering there, instead of filtering in SQL.
- **Losing dates as text.** Use `parse_dates` (or `pd.to_datetime`) after reading.

## Summary

- `pd.read_sql_query` turns query results into DataFrames; `parse_dates` converts date columns.
- Pass values with placeholders and `params`, never by pasting text into SQL, to prevent SQL injection.
- `executemany` inserts many rows; `commit()` saves changes.
- `to_sql` writes a DataFrame into a table.
- Let SQL reduce big data; use Pandas for exploration, reshaping, charts and models.
