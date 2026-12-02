---
title: Combining tables with concat
summary: Stack tables on top of each other or side by side with concat, load many files at once, label where rows came from and avoid duplicate index labels.
chapter: Analysis
minutes: 10
quiz:
  - q: "What does `pd.concat([jan, feb])` do by default?"
    kind: single
    options: ["Joins on a key", "Stacks the rows of feb under the rows of jan", "Places the tables side by side"]
    correct: [1]
    explain: "concat stacks along axis 0 (rows) by default."
  - q: "What does `ignore_index=True` do?"
    kind: single
    options: ["Drops the index column", "Builds a fresh 0, 1, 2... index instead of keeping the old labels", "Ignores columns that differ"]
    correct: [1]
    explain: "Without it, the original labels repeat (0, 1, 0, 1...)."
  - q: "If one table has a column the other lacks, what happens?"
    kind: single
    options: ["An error", "The column is kept and missing values become NaN", "The column is dropped"]
    correct: [1]
    explain: "concat uses an outer join on columns by default; join=\"inner\" keeps only shared columns."
  - q: "When should you use merge instead of concat?"
    kind: single
    options: ["When rows must be matched on a key such as customer_id", "When tables have the same columns", "Never"]
    correct: [0]
    explain: "concat glues tables by position or label; merge matches rows by key values."
  - q: "Why is concatenating inside a loop, one table at a time, a bad idea?"
    kind: single
    options: ["It gives wrong results", "It is slow, because the whole table is copied every time", "It is not allowed"]
    correct: [1]
    explain: "Collect the tables in a list and call concat once."
---
Data often arrives in pieces: one file per month, one export per shop, one sheet per region. Before you can analyse it, you need to put the pieces together into one table. When the pieces share the same columns and you simply want to **stack** them, the tool is `pd.concat`. This page shows how to stack rows, place tables side by side, keep track of where each row came from, and load a whole folder of files at once.

## Stacking rows

`pd.concat` takes a **list** of DataFrames and stacks them:

```python
import pandas as pd

jan = pd.DataFrame({"product": ["pen", "book"], "units": [120, 30]})
feb = pd.DataFrame({"product": ["pen", "bag"], "units": [100, 15]})
both = pd.concat([jan, feb])
print(both)
```

```text
  product  units
0     pen    120
1    book     30
0     pen    100
1     bag     15
```

The rows are all there, but look at the index: `0, 1, 0, 1`. Each piece kept its own labels, so the labels now repeat. That breaks `loc` lookups and can cause confusing results later.

## A fresh index with ignore_index

`ignore_index=True` throws the old labels away and numbers the rows again:

```python
import pandas as pd

jan = pd.DataFrame({"product": ["pen", "book"], "units": [120, 30]})
feb = pd.DataFrame({"product": ["pen", "bag"], "units": [100, 15]})
both = pd.concat([jan, feb], ignore_index=True)
print(both)
print(both.index.is_unique)
```

```text
  product  units
0     pen    120
1    book     30
2     pen    100
3     bag     15
True
```

Use it whenever the old index carried no meaning, which is the usual case for row numbers.

## Remembering where rows came from

After stacking, you often need to know which piece a row came from. The simplest way is to add a column to each piece before stacking, using `assign`:

```python
import pandas as pd

jan = pd.DataFrame({"product": ["pen", "book"], "units": [120, 30]})
feb = pd.DataFrame({"product": ["pen", "bag"], "units": [100, 15]})
sales = pd.concat([jan.assign(month="Jan"), feb.assign(month="Feb")], ignore_index=True)
print(sales)
print(sales.groupby("month", sort=False)["units"].sum())
```

```text
  product  units month
0     pen    120   Jan
1    book     30   Jan
2     pen    100   Feb
3     bag     15   Feb
month
Jan    150
Feb    115
Name: units, dtype: int64
```

Another way is `keys`, which adds an outer index level with a label per piece:

```python
import pandas as pd

jan = pd.DataFrame({"product": ["pen", "book"], "units": [120, 30]})
feb = pd.DataFrame({"product": ["pen", "bag"], "units": [100, 15]})
sales = pd.concat([jan, feb], keys=["Jan", "Feb"], names=["month", "row"])
print(sales)
print(sales.reset_index(level="month").reset_index(drop=True))
```

```text
          product  units
month row               
Jan   0       pen    120
      1      book     30
Feb   0       pen    100
      1       bag     15
  month product  units
0   Jan     pen    120
1   Jan    book     30
2   Feb     pen    100
3   Feb     bag     15
```

The `assign` style is easier to read and gives a normal column straight away, so it is the one most analysts reach for.

## Columns that do not match

Pieces from different sources rarely line up perfectly. By default `concat` keeps **every** column, filling gaps with `NaN`:

```python
import pandas as pd

shop_a = pd.DataFrame({"product": ["pen"], "units": [10], "price": [1.5]})
shop_b = pd.DataFrame({"product": ["book"], "units": [3], "discount": [0.1]})
print(pd.concat([shop_a, shop_b], ignore_index=True))
print(pd.concat([shop_a, shop_b], ignore_index=True, join="inner"))
```

```text
  product  units  price  discount
0     pen     10    1.5       NaN
1    book      3    NaN       0.1
  product  units
0     pen     10
1    book      3
```

`join="inner"` keeps only the columns that every piece shares. Before stacking real files, compare their columns; a column called `Units` in one file and `units` in another will quietly become two half-empty columns:

```python
import pandas as pd

shop_a = pd.DataFrame({"product": ["pen"], "units": [10]})
shop_b = pd.DataFrame({"Product": ["book"], "Units": [3]})
print(pd.concat([shop_a, shop_b], ignore_index=True))
shop_b.columns = shop_b.columns.str.lower()
print(pd.concat([shop_a, shop_b], ignore_index=True))
```

```text
  product  units Product  Units
0     pen   10.0     NaN    NaN
1     NaN    NaN    book    3.0
  product  units
0     pen     10
1    book      3
```

Cleaning the column names first (as on the cleaning page) fixes it.

## Side by side: axis=1

`axis=1` places tables next to each other, lining rows up by their **index labels**:

```python
import pandas as pd

units = pd.DataFrame({"units": [120, 30, 12]}, index=["pen", "book", "bag"])
prices = pd.DataFrame({"price": [1.5, 12.0]}, index=["pen", "book"])
print(pd.concat([units, prices], axis=1))
```

```text
      units  price
pen     120    1.5
book     30   12.0
bag      12    NaN
```

Rows are matched by label, not by position, so `bag` gets `NaN` for its missing price. This is handy for putting several Series together into one table:

```python
import pandas as pd

scores = pd.Series([70, 85, 90], index=["Amina", "Bilal", "Chen"], name="maths")
english = pd.Series([88, 72, 95], index=["Amina", "Bilal", "Chen"], name="english")
report = pd.concat([scores, english], axis=1)
report["average"] = report.mean(axis=1)
print(report)
```

```text
       maths  english  average
Amina     70       88     79.0
Bilal     85       72     78.5
Chen      90       95     92.5
```

When the rows should be matched on a **column** such as a customer ID, use `merge` instead (previous page).

## concat versus merge

| You want to | Use |
|---|---|
| Stack months, shops or files with the same columns | `concat` |
| Put Series or tables side by side on the same index | `concat(axis=1)` |
| Match rows by a key column (orders to customers) | `merge` |

## Loading a folder of files

A very common real task: twelve monthly CSV files, one table wanted. Read each file into a list, then call `concat` **once**. This example writes three small files first so it runs anywhere:

```python
import pandas as pd
from pathlib import Path

folder = Path("monthly")
folder.mkdir(exist_ok=True)
for month, units in [("2026-01", [5, 7]), ("2026-02", [6, 2]), ("2026-03", [9, 4])]:
    pd.DataFrame({"product": ["pen", "book"], "units": units}).to_csv(folder / f"sales_{month}.csv", index=False)

pieces = []
for path in sorted(folder.glob("sales_*.csv")):
    piece = pd.read_csv(path)
    piece["month"] = path.stem.removeprefix("sales_")
    pieces.append(piece)

sales = pd.concat(pieces, ignore_index=True)
print(sales)
print(sales.pivot_table(index="product", columns="month", values="units", aggfunc="sum"))
```

```text
  product  units    month
0     pen      5  2026-01
1    book      7  2026-01
2     pen      6  2026-02
3    book      2  2026-02
4     pen      9  2026-03
5    book      4  2026-03
month    2026-01  2026-02  2026-03
product                           
book           7        2        4
pen            5        6        9
```

The pattern has three parts:

1. `sorted(folder.glob(...))` finds the files in a predictable order.
2. Each file is read and labelled with its source (here, the month from the file name).
3. One `concat` at the end builds the table.

### Why not concat inside the loop?

It is tempting to write `sales = pd.concat([sales, piece])` on every pass. That works, but every call copies the **whole** growing table, so a loop over hundreds of files gets slower and slower. Appending to a Python list is cheap; concatenate once at the end.

## Adding a few rows

To add a handful of new rows, build them as a small DataFrame and concatenate:

```python
import pandas as pd

products = pd.DataFrame({"product": ["pen", "book"], "price": [1.5, 12.0]})
new_rows = pd.DataFrame([{"product": "bag", "price": 25.0}, {"product": "ruler", "price": 2.0}])
products = pd.concat([products, new_rows], ignore_index=True)
print(products)
```

```text
  product  price
0     pen    1.5
1    book   12.0
2     bag   25.0
3   ruler    2.0
```

Older tutorials use `df.append(...)`; that method was removed from Pandas, so `concat` is the way now.

## Checking the result

After stacking, run a few quick checks:

```python
import pandas as pd

jan = pd.DataFrame({"product": ["pen", "book"], "units": [120, 30]})
feb = pd.DataFrame({"product": ["pen", "book"], "units": [100, "45"]})
sales = pd.concat([jan, feb], ignore_index=True)
print(len(sales) == len(jan) + len(feb))
print(sales.dtypes)
print(sales.duplicated().sum())
```

```text
True
product       str
units      object
dtype: object
0
```

The row count adds up, but `units` became `object` because one file stored a number as text. Spotting that now saves a confusing error later; fix it with `pd.to_numeric` (data types page).

## Common mistakes

- **Forgetting `ignore_index=True`**, leaving repeated index labels.
- **Passing tables without a list**: write `pd.concat([a, b])`, not `pd.concat(a, b)`.
- **Mismatched column names** that turn into extra half-empty columns.
- **Concatenating in a loop** instead of collecting a list first.
- **Using `concat` when you need `merge`**, so rows are glued by position instead of matched by key.

## Summary

- `pd.concat([a, b])` stacks tables; `ignore_index=True` renumbers the rows.
- Label each piece with `assign` (or `keys`) so you know where rows came from.
- Mismatched columns become `NaN`; `join="inner"` keeps shared columns only. Clean names first.
- `axis=1` places tables side by side, aligned on the index.
- Read many files into a list and call `concat` once; then check row counts and types.
