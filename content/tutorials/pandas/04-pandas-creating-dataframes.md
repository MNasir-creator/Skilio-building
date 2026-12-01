---
title: Creating DataFrames
summary: Build DataFrames from dictionaries, lists of records, lists of lists and NumPy arrays, and generate sample data for practice.
chapter: Getting started
minutes: 10
quiz:
  - q: "What does a list of dictionaries become in pd.DataFrame(...)?"
    kind: single
    options: ["One row per dictionary, with keys as columns", "One column per dictionary", "An error"]
    correct: [0]
    explain: "Each dictionary is a record (row); its keys become column names."
  - q: "What happens when one record is missing a key that others have?"
    kind: single
    options: ["An error", "That cell becomes NaN (missing)", "The record is dropped"]
    correct: [1]
    explain: "Pandas fills missing fields with NaN."
  - q: "Which argument names the columns when you build a DataFrame from a list of lists?"
    kind: single
    options: ["names=", "columns=", "header=", "labels="]
    correct: [1]
    explain: "pd.DataFrame(rows, columns=[...])."
  - q: "What does `pd.date_range(\"2026-01-01\", periods=3, freq=\"D\")` create?"
    kind: single
    options: ["Three random dates", "Three consecutive days starting 1 January 2026", "A DataFrame"]
    correct: [1]
    explain: "date_range creates evenly spaced dates; freq=\"D\" means daily."
  - q: "Why do examples often set a random seed when generating sample data?"
    kind: single
    options: ["To make the data bigger", "So the same data is produced every time", "Pandas requires it"]
    correct: [1]
    explain: "A fixed seed makes results reproducible, which makes examples and tests reliable."
---
Most of the time you will **read** DataFrames from files or databases. But building them by hand is a skill you will use constantly: for quick experiments, for testing your code with a small known dataset, for turning API results into a table, and for asking questions online with an example others can run. Pandas accepts data in many shapes; this page shows the ones you will meet most.

## From a dictionary of lists (column by column)

You saw this on the previous page: keys become columns, lists become their values.

```python
import pandas as pd

df = pd.DataFrame({
    "product": ["pen", "book", "bag"],
    "price": [1.5, 12.0, 25.0],
    "in_stock": [True, False, True],
})
print(df)
```

```text
  product  price  in_stock
0     pen    1.5      True
1    book   12.0     False
2     bag   25.0      True
```

## From a list of dictionaries (row by row)

Data from web APIs and JSON files usually arrives as a list of **records**, one dictionary per row. Pandas turns each dictionary into a row and each key into a column:

```python
import pandas as pd

orders = [
    {"id": 1, "customer": "Amina", "total": 45.0},
    {"id": 2, "customer": "Bilal", "total": 12.5},
    {"id": 3, "customer": "Chen", "total": 80.0, "coupon": "SAVE10"},
]
df = pd.DataFrame(orders)
print(df)
```

```text
   id customer  total  coupon
0   1    Amina   45.0     NaN
1   2    Bilal   12.5     NaN
2   3     Chen   80.0  SAVE10
```

Only the third order had a coupon, so the other two get `NaN` in that column. Pandas never refuses messy records; it fills the gaps and lets you clean them later.

## From a list of lists (rows without names)

When rows are plain lists (as from a CSV reader or a database cursor), give the column names separately:

```python
import pandas as pd

rows = [
    ["2026-12-01", "Lahore", 22],
    ["2026-12-01", "Karachi", 27],
    ["2026-12-02", "Lahore", 24],
]
df = pd.DataFrame(rows, columns=["date", "city", "max_temp"])
print(df)
```

```text
         date     city  max_temp
0  2026-12-01   Lahore        22
1  2026-12-01  Karachi        27
2  2026-12-02   Lahore        24
```

## Choosing the index

Pass `index=` to set row labels at creation time:

```python
import pandas as pd

df = pd.DataFrame(
    {"min": [9, 11, 8], "max": [22, 24, 19]},
    index=["Mon", "Tue", "Wed"],
)
print(df)
print(df.loc["Tue", "max"])
```

```text
     min  max
Mon    9   22
Tue   11   24
Wed    8   19
24
```

## From a dictionary of dictionaries

An outer dictionary of columns, each mapping row labels to values, builds a table with a labelled index straight away. `orient="index"` flips the meaning so the outer keys become rows:

```python
import pandas as pd

data = {
    "Amina": {"python": 88, "sql": 75},
    "Bilal": {"python": 72, "sql": 90},
}
print(pd.DataFrame(data))
print(pd.DataFrame.from_dict(data, orient="index"))
```

```text
        Amina  Bilal
python     88     72
sql        75     90
       python  sql
Amina      88   75
Bilal      72   90
```

## From NumPy arrays

A two-dimensional NumPy array becomes a DataFrame directly; add column names to make it readable:

```python
import numpy as np
import pandas as pd

grid = np.arange(12).reshape(3, 4)
df = pd.DataFrame(grid, columns=["a", "b", "c", "d"])
print(df)
```

```text
   a  b   c   d
0  0  1   2   3
1  4  5   6   7
2  8  9  10  11
```

## Generating sample data

For practice and tests you often want a realistic-looking dataset. Combine `pd.date_range` with NumPy's random generator. A fixed **seed** makes the data the same on every run:

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(seed=42)
days = pd.date_range("2026-12-01", periods=7, freq="D")
sales = pd.DataFrame({
    "date": days,
    "city": rng.choice(["Lahore", "Karachi", "Multan"], size=7),
    "units": rng.integers(5, 50, size=7),
})
print(sales)
print(sales.dtypes)
```

```text
        date     city  units
0 2026-12-01   Lahore     36
1 2026-12-02   Multan     14
2 2026-12-03  Karachi      9
3 2026-12-04  Karachi     28
4 2026-12-05  Karachi     48
5 2026-12-06   Multan     38
6 2026-12-07   Lahore     39
date     datetime64[us]
city                str
units             int64
dtype: object
```

Notice the `date` column has the type `datetime64`: Pandas understands these as real dates, which unlocks the date features you will learn later.

## Adding rows

Collect new rows in a list and build (or concatenate) once. Adding rows one at a time in a loop is slow and is no longer supported by older shortcuts such as `df.append`. The concat page covers combining tables:

```python
import pandas as pd

rows = []
for n in range(1, 4):
    rows.append({"n": n, "square": n * n})
table = pd.DataFrame(rows)
more = pd.DataFrame([{"n": 4, "square": 16}])
table = pd.concat([table, more], ignore_index=True)
print(table)
```

```text
   n  square
0  1       1
1  2       4
2  3       9
3  4      16
```

## Copying a DataFrame

`df.copy()` makes an independent copy. In Pandas 3, selections and method results behave like copies anyway (this is called **Copy-on-Write**), so changing a subset never accidentally changes the original:

```python
import pandas as pd

df = pd.DataFrame({"a": [1, 2, 3]})
subset = df[df["a"] > 1]
subset["a"] = 0
print(df["a"].tolist())
print(subset["a"].tolist())
```

```text
[1, 2, 3]
[0, 0]
```

In older Pandas versions this pattern produced the famous `SettingWithCopyWarning`. With Pandas 3 the behaviour is simple: changing `subset` never changes `df`.

## Common mistakes

- **Lists of different lengths** in a dictionary of lists: Pandas raises a `ValueError`.
- **Appending rows in a loop.** Collect them in a Python list and build the DataFrame once.
- **Forgetting `columns=`** with a list of lists, which leaves columns named 0, 1, 2.
- **Generating random data without a seed** when results must be reproducible.

## Summary

- Dictionary of lists: one key per column. List of dictionaries: one record per row, with `NaN` for missing keys.
- List of lists needs `columns=`; `index=` sets row labels.
- `DataFrame.from_dict(..., orient="index")` turns outer keys into rows.
- NumPy arrays, `pd.date_range` and a seeded random generator make sample data.
- Build rows in a list and create or `concat` once; in Pandas 3, subsets behave like copies.
