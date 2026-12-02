---
title: Advanced aggregation and transform
summary: Several statistics per group with agg and named aggregation, custom functions, and transform for group-level values on every row.
chapter: Analysis
minutes: 12
quiz:
  - q: "What does named aggregation look like?"
    kind: single
    options: ["agg(total=(\"revenue\", \"sum\"))", "agg(\"revenue\" = sum)", "sum(name=\"total\")"]
    correct: [0]
    explain: "new_name=(column, function) gives clean column names in one step."
  - q: "What is the difference between agg and transform?"
    kind: single
    options: ["None", "agg returns one row per group; transform returns a value for every original row", "transform is only for text"]
    correct: [1]
    explain: "transform broadcasts the group result back to each row, keeping the original shape."
  - q: "How do you calculate each order's share of its city's revenue?"
    kind: single
    options: ["df.revenue / df.revenue.sum()", "df.revenue / df.groupby(\"city\").revenue.transform(\"sum\")", "df.groupby(\"city\").revenue.share()"]
    correct: [1]
    explain: "transform(\"sum\") gives the city total on every row, so the division works row by row."
  - q: "Can agg use your own function?"
    kind: single
    options: ["No, only built-in names", "Yes, any function that turns a Series into one value"]
    correct: [1]
    explain: "For example agg(spread=(\"price\", lambda s: s.max() - s.min()))."
  - q: "What does `groupby(...).cumcount()` give?"
    kind: single
    options: ["The size of each group", "A running number (0, 1, 2...) within each group", "The cumulative sum"]
    correct: [1]
    explain: "cumcount numbers rows inside each group, e.g. a customer's 1st, 2nd, 3rd order."
---
The groupby page used one statistic at a time. Real reports usually need several at once ("number of orders, total and average revenue, and the best day, per city"), with tidy column names ready to share. And sometimes you need group information **on every row**, for example "this order's share of its city's total" or "how far above the city average is this order". This page covers both: `agg` for compact summaries and `transform` for group-level values that keep the original rows.

The examples use this table:

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore", "Karachi", "Multan"],
    "customer": ["Amina", "Bilal", "Chen", "Dara", "Bilal", "Amina", "Eman", "Dara"],
    "units": [10, 3, 5, 8, 12, 1, 2, 2],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0, 24.0, 50.0],
})
print(orders.groupby("city")["revenue"].agg(["count", "sum", "mean", "max"]))
```

```text
         count    sum       mean   max
city                                  
Karachi      3   78.0  26.000000  36.0
Lahore       3  100.0  33.333333  60.0
Multan       2   62.0  31.000000  50.0
```

## Several statistics with agg

`agg` takes a list of function names and returns one column per statistic. Different columns can get different statistics with a dictionary:

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore", "Karachi", "Multan"],
    "units": [10, 3, 5, 8, 12, 1, 2, 2],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0, 24.0, 50.0],
})
summary = orders.groupby("city").agg({"units": "sum", "revenue": ["sum", "mean"]})
print(summary)
```

```text
        units revenue           
          sum     sum       mean
city                            
Karachi    17    78.0  26.000000
Lahore     16   100.0  33.333333
Multan     10    62.0  31.000000
```

The result has **two levels** of column names (`revenue` / `sum`), which is awkward to work with. Named aggregation, below, avoids that.

## Named aggregation

The clearest style names each output column and says which column and function produce it: `new_name=(column, function)`:

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore", "Karachi", "Multan"],
    "customer": ["Amina", "Bilal", "Chen", "Dara", "Bilal", "Amina", "Eman", "Dara"],
    "units": [10, 3, 5, 8, 12, 1, 2, 2],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0, 24.0, 50.0],
})
report = (
    orders.groupby("city")
    .agg(
        orders=("revenue", "size"),
        customers=("customer", "nunique"),
        units=("units", "sum"),
        revenue=("revenue", "sum"),
        avg_order=("revenue", "mean"),
    )
    .round(2)
    .sort_values("revenue", ascending=False)
)
print(report)
```

```text
         orders  customers  units  revenue  avg_order
city                                                 
Lahore        3          2     16    100.0      33.33
Karachi       3          2     17     78.0      26.00
Multan        2          1     10     62.0      31.00
```

One line per output column, flat column names, and a table ready to export. This is the pattern to reach for in real reports.

## Custom functions in agg

Any function that turns a Series into a single value can be used, either named with `def` or as a `lambda`:

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore", "Karachi", "Multan"],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0, 24.0, 50.0],
})

def share_over_20(s):
    return round((s > 20).mean(), 2)

print(orders.groupby("city").agg(
    spread=("revenue", lambda s: s.max() - s.min()),
    big_share=("revenue", share_over_20),
))
```

```text
         spread  big_share
city                      
Karachi    18.0       0.67
Lahore     45.0       0.67
Multan     38.0       0.50
```

Built-in names (`"sum"`, `"mean"`) are much faster than custom functions on large data, so use custom ones only when nothing built in fits.

## transform: group values on every row

`agg` shrinks each group to one row. `transform` calculates a group value and **puts it back on every row of that group**, so the result lines up with the original table:

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore"],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0],
})
orders["city_total"] = orders.groupby("city")["revenue"].transform("sum")
orders["share_of_city"] = (orders["revenue"] / orders["city_total"]).round(2)
orders["vs_city_avg"] = (orders["revenue"] - orders.groupby("city")["revenue"].transform("mean")).round(1)
print(orders)
```

```text
      city  revenue  city_total  share_of_city  vs_city_avg
0   Lahore     15.0       100.0           0.15        -18.3
1  Karachi     36.0        54.0           0.67          9.0
2   Lahore     60.0       100.0           0.60         26.7
3   Multan     12.0        12.0           1.00          0.0
4  Karachi     18.0        54.0           0.33         -9.0
5   Lahore     25.0       100.0           0.25         -8.3
```

Each Lahore row now knows Lahore's total, so ratios and differences are simple column arithmetic. This pattern answers questions like "which orders were unusually large **for their city**?".

### Standardising within groups

A common analytics step is comparing values within their own group, for example scores relative to each class:

```python
import pandas as pd

scores = pd.DataFrame({
    "class": ["A", "A", "A", "B", "B", "B"],
    "student": ["s1", "s2", "s3", "s4", "s5", "s6"],
    "score": [60, 70, 80, 85, 90, 95],
})
g = scores.groupby("class")["score"]
scores["z"] = ((scores["score"] - g.transform("mean")) / g.transform("std")).round(2)
print(scores)
```

```text
  class student  score    z
0     A      s1     60 -1.0
1     A      s2     70  0.0
2     A      s3     80  1.0
3     B      s4     85 -1.0
4     B      s5     90  0.0
5     B      s6     95  1.0
```

Student s1 scored 60, which is low in class A; s4 scored 85, which is equally low in class B. Raw scores hide that; the within-group z-score shows it.

## Running calculations within groups

Cumulative methods and `shift` also work per group, which is essential for customer histories:

```python
import pandas as pd

orders = pd.DataFrame({
    "customer": ["Amina", "Bilal", "Amina", "Amina", "Bilal"],
    "date": pd.to_datetime(["2026-12-01", "2026-12-02", "2026-12-05", "2026-12-20", "2026-12-21"]),
    "revenue": [15.0, 36.0, 60.0, 25.0, 18.0],
}).sort_values(["customer", "date"])
g = orders.groupby("customer")
orders["order_no"] = g.cumcount() + 1
orders["spent_so_far"] = g["revenue"].cumsum()
orders["days_since_last"] = g["date"].diff().dt.days
print(orders)
```

```text
  customer       date  revenue  order_no  spent_so_far  days_since_last
0    Amina 2026-12-01     15.0         1          15.0              NaN
2    Amina 2026-12-05     60.0         2          75.0              4.0
3    Amina 2026-12-20     25.0         3         100.0             15.0
1    Bilal 2026-12-02     36.0         1          36.0              NaN
4    Bilal 2026-12-21     18.0         2          54.0             19.0
```

- `cumcount` numbers each customer's orders: first, second, third.
- `cumsum` gives lifetime spend so far.
- `diff` on the dates gives the gap since the previous order: a classic input for churn analysis.

## Percentage of the grand total per group

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore"],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0],
})
totals = orders.groupby("city")["revenue"].sum()
print((totals / totals.sum() * 100).round(1).sort_values(ascending=False))
```

```text
city
Lahore     60.2
Karachi    32.5
Multan      7.2
Name: revenue, dtype: float64
```

## Common mistakes

- **Dictionaries of lists in `agg`**, which create hard-to-use two-level column names. Prefer named aggregation.
- **Using `agg` when you need a value per row.** Use `transform`.
- **Forgetting to sort by date** before cumulative calculations within groups.
- **Custom lambdas on big data** when a built-in name would be much faster.

## Summary

- `agg([...])` and `agg({col: ...})` compute several statistics per group.
- Named aggregation, `new=(column, function)`, gives flat, readable report tables.
- Custom functions work in `agg` but built-in names are faster.
- `transform` returns a group value on every row, enabling shares, differences and z-scores within groups.
- `cumcount`, `cumsum`, `diff` and `shift` work per group for histories and running totals.
