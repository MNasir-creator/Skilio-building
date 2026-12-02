---
title: Pandas grouping and aggregating
summary: groupby, agg and pivot tables.
chapter: Analysis
minutes: 8
quiz:
  - q: "What does `df.groupby(\"city\")[\"amount\"].sum()` return?"
    kind: single
    options: ["The total amount for each city", "The number of cities", "The largest amount"]
    correct: [0]
    explain: "groupby splits rows by city, then sum() totals amount within each group."
  - q: "Which method applies several functions at once, e.g. sum and mean?"
    kind: single
    options: ["agg()", "apply_many()", "both()"]
    correct: [0]
    explain: "agg([\"sum\", \"mean\"]) runs several aggregations per group."
---
**Grouping** answers questions like "total sales per city" or "average score per class".

```python
import pandas as pd

sales = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Karachi", "Quetta"],
    "month": ["Jan", "Jan", "Feb", "Feb", "Feb"],
    "amount": [1200, 950, 700, 1300, 400],
})
```

## groupby

```python
print(sales.groupby("city")["amount"].sum())
```

```text
city
Karachi    2250
Lahore     1900
Quetta      400
Name: amount, dtype: int64
```

The idea is **split → apply → combine**: split rows into groups, apply a function to each, combine the results.

## Several statistics at once

```python
print(sales.groupby("city")["amount"].agg(["sum", "mean", "count"]))
```

## Grouping by more than one column

```python
print(sales.groupby(["city", "month"])["amount"].sum())
```

## Pivot tables

A pivot table spreads one grouping across the columns:

```python
table = sales.pivot_table(
    index="city", columns="month", values="amount", aggfunc="sum", fill_value=0
)
print(table)
```

```text
month     Feb   Jan
city
Karachi  1300   950
Lahore    700  1200
Quetta    400     0
```

## Turning the result back into a table

```python
totals = sales.groupby("city", as_index=False)["amount"].sum()
print(totals.sort_values("amount", ascending=False))
```
