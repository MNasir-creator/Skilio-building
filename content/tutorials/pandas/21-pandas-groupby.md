---
title: Grouping data with groupby
summary: Split rows into groups, summarise each group, group by several columns, count and size, and filter or loop over groups.
chapter: Analysis
minutes: 13
quiz:
  - q: "What does `df.groupby(\"city\")[\"revenue\"].sum()` return?"
    kind: single
    options: ["The total revenue", "Total revenue for each city", "The number of cities"]
    correct: [1]
    explain: "groupby splits rows by city, then sum adds up revenue within each group."
  - q: "What is the difference between size() and count()?"
    kind: single
    options: ["None", "size counts all rows per group; count counts non-missing values per column", "count includes missing values"]
    correct: [1]
    explain: "size() is the number of rows; count() skips missing values."
  - q: "What does `as_index=False` do in groupby?"
    kind: single
    options: ["Removes the groups", "Keeps the group keys as normal columns in the result", "Sorts the result"]
    correct: [1]
    explain: "Without it, the keys become the index; with it, you get a flat table."
  - q: "Which call keeps only cities with more than 2 orders?"
    kind: single
    options: ["df.groupby(\"city\").filter(lambda g: len(g) > 2)", "df[df.groupby(\"city\") > 2]", "df.groupby(\"city\").head(2)"]
    correct: [0]
    explain: "filter keeps or drops whole groups based on a condition."
  - q: "What are the three steps of split-apply-combine?"
    kind: single
    options: ["Read, clean, save", "Split rows into groups, apply a calculation to each, combine the results", "Sort, filter, count"]
    correct: [1]
    explain: "That is exactly what groupby does."
---
"Total sales **per city**", "average score **per course**", "number of orders **per day**": a huge share of analysis questions end with "per something". In Pandas, the answer is almost always `groupby`. It works in three steps, often called **split-apply-combine**: split the rows into groups that share a value, apply a calculation to each group, and combine the results into a new table. Once you are comfortable with `groupby`, you can answer most business questions in a single line.

The examples use this table of orders:

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore", "Karachi", "Multan"],
    "product": ["pen", "book", "book", "pen", "pen", "bag", "book", "bag"],
    "units": [10, 3, 5, 8, 12, 1, 2, 2],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0, 24.0, 50.0],
})
print(orders)
```

```text
      city product  units  revenue
0   Lahore     pen     10     15.0
1  Karachi    book      3     36.0
2   Lahore    book      5     60.0
3   Multan     pen      8     12.0
4  Karachi     pen     12     18.0
5   Lahore     bag      1     25.0
6  Karachi    book      2     24.0
7   Multan     bag      2     50.0
```

## A first group summary

Name the column to group by, the column to summarise, and the calculation:

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore", "Karachi", "Multan"],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0, 24.0, 50.0],
})
print(orders.groupby("city")["revenue"].sum())
print(orders.groupby("city")["revenue"].mean().round(2))
```

```text
city
Karachi     78.0
Lahore     100.0
Multan      62.0
Name: revenue, dtype: float64
city
Karachi    26.00
Lahore     33.33
Multan     31.00
Name: revenue, dtype: float64
```

The group keys become the **index** of the result, sorted alphabetically. Any statistic works: `sum`, `mean`, `median`, `min`, `max`, `std`, `count`, `nunique`, `first`, `last` and more.

To get a regular table with the key as a column, use `as_index=False` or `reset_index()`:

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore", "Karachi", "Multan"],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0, 24.0, 50.0],
})
summary = orders.groupby("city", as_index=False)["revenue"].sum()
print(summary.sort_values("revenue", ascending=False))
```

```text
      city  revenue
1   Lahore    100.0
0  Karachi     78.0
2   Multan     62.0
```

## Summarising several columns

Select several columns (or none, to use all numeric ones):

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore", "Karachi", "Multan"],
    "units": [10, 3, 5, 8, 12, 1, 2, 2],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0, 24.0, 50.0],
})
print(orders.groupby("city")[["units", "revenue"]].sum())
```

```text
         units  revenue
city                   
Karachi     17     78.0
Lahore      16    100.0
Multan      10     62.0
```

## Counting rows per group

`size()` counts the rows in each group; it is the usual answer to "how many orders per city?". `count()` counts non-missing values per column, which can differ when data has gaps:

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore"],
    "coupon": ["SAVE10", None, None, "SAVE10", "WELCOME", None],
})
print(orders.groupby("city").size())
print(orders.groupby("city")["coupon"].count())
print(orders.groupby("city")["coupon"].nunique())
```

```text
city
Karachi    2
Lahore     3
Multan     1
dtype: int64
city
Karachi    1
Lahore     1
Multan     1
Name: coupon, dtype: int64
city
Karachi    1
Lahore     1
Multan     1
Name: coupon, dtype: int64
```

## Grouping by several columns

Pass a list of columns. The result has one row per **combination**, with a two-level index:

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore", "Karachi", "Multan"],
    "product": ["pen", "book", "book", "pen", "pen", "bag", "book", "bag"],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0, 24.0, 50.0],
})
by_city_product = orders.groupby(["city", "product"])["revenue"].sum()
print(by_city_product)
print(by_city_product.unstack(fill_value=0))
```

```text
city     product
Karachi  book       60.0
         pen        18.0
Lahore   bag        25.0
         book       60.0
         pen        15.0
Multan   bag        50.0
         pen        12.0
Name: revenue, dtype: float64
product   bag  book   pen
city                     
Karachi   0.0  60.0  18.0
Lahore   25.0  60.0  15.0
Multan   50.0   0.0  12.0
```

`unstack` turns the inner level into columns, producing a readable cross-table (the pivot tables page does the same with `pivot_table`).

## Sorting and ranking groups

Group results are ordinary Series or DataFrames, so sorting and `head` work as usual:

```python
import pandas as pd

orders = pd.DataFrame({
    "product": ["pen", "book", "book", "pen", "pen", "bag", "book", "bag"],
    "units": [10, 3, 5, 8, 12, 1, 2, 2],
})
best_sellers = orders.groupby("product")["units"].sum().sort_values(ascending=False)
print(best_sellers)
print("Top product:", best_sellers.index[0])
```

```text
product
pen     30
book    10
bag      3
Name: units, dtype: int64
Top product: pen
```

## Grouping by a calculated key

You can group by any Series of the same length, not just an existing column: a date part, a bucket, or the result of a function:

```python
import pandas as pd

orders = pd.DataFrame({
    "date": pd.to_datetime(["2026-12-01", "2026-12-01", "2026-12-06", "2026-12-07", "2026-12-08"]),
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0],
})
print(orders.groupby(orders["date"].dt.day_name())["revenue"].sum())
big = orders["revenue"] >= 30
print(orders.groupby(big)["revenue"].agg(["count", "sum"]))
```

```text
date
Monday     12.0
Sunday     60.0
Tuesday    69.0
Name: revenue, dtype: float64
         count   sum
revenue             
False        3  45.0
True         2  96.0
```

## Keeping or dropping whole groups: filter

`filter` keeps the rows of groups that meet a condition, which answers questions like "show orders from cities with at least three orders":

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore"],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0],
})
busy = orders.groupby("city").filter(lambda g: len(g) >= 3)
print(busy)
```

```text
     city  revenue
0  Lahore     15.0
2  Lahore     60.0
5  Lahore     25.0
```

## First, last and top rows per group

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore"],
    "order": [1, 2, 3, 4, 5, 6],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0],
})
print(orders.groupby("city").head(1))
idx = orders.groupby("city")["revenue"].idxmax()
print(orders.loc[idx])
```

```text
      city  order  revenue
0   Lahore      1     15.0
1  Karachi      2     36.0
3   Multan      4     12.0
      city  order  revenue
1  Karachi      2     36.0
2   Lahore      3     60.0
3   Multan      4     12.0
```

`idxmax` per group returns the row label of each group's largest value, and `.loc` fetches those full rows: "the biggest order in each city".

## Looping over groups

Iterating over a `groupby` gives each key and its sub-table. It is handy for reports, plots or saving one file per group:

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan"],
    "revenue": [15.0, 36.0, 60.0, 12.0],
})
for city, group in orders.groupby("city"):
    print(f"{city}: {len(group)} orders, total {group['revenue'].sum()}")
```

```text
Karachi: 1 orders, total 36.0
Lahore: 2 orders, total 75.0
Multan: 1 orders, total 12.0
```

For calculations, prefer the built-in aggregations; loops are for side effects such as printing or saving.

## Missing keys

Rows whose group key is missing are left out unless you pass `dropna=False` (see the missing data page).

## Common mistakes

- **Forgetting to select a column**, so every numeric column is summarised (or text columns cause errors).
- **Confusing `size` and `count`.** `size` counts rows; `count` counts non-missing values.
- **Expecting a flat table** when the keys became the index. Use `as_index=False` or `reset_index()`.
- **Looping over groups to calculate totals** that `groupby().sum()` gives directly.

## Summary

- `groupby(key)[column].stat()` splits, applies and combines in one line.
- Keys become the index; `as_index=False` or `reset_index()` give a flat table.
- `size()` counts rows per group; `count()` counts values; `nunique()` counts distinct values.
- Group by several columns for combinations; `unstack` makes a cross-table.
- Group by calculated keys; `filter` keeps whole groups; `head` and `idxmax` find rows per group.
