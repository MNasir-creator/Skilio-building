---
title: Pivot tables and crosstabs
summary: Build spreadsheet-style summary tables with pivot_table and crosstab - rows, columns, values, totals and percentages.
chapter: Analysis
minutes: 11
quiz:
  - q: "In `pivot_table(index=\"city\", columns=\"product\", values=\"revenue\", aggfunc=\"sum\")`, what are the rows?"
    kind: single
    options: ["Products", "Cities", "Revenue values"]
    correct: [1]
    explain: "index sets the rows, columns sets the columns, values and aggfunc fill the cells."
  - q: "What does `margins=True` add?"
    kind: single
    options: ["Spacing", "Row and column totals (labelled All)", "Percentages"]
    correct: [1]
    explain: "margins adds an All row and an All column with grand totals."
  - q: "What does `pd.crosstab(df.city, df.product)` count by default?"
    kind: single
    options: ["The revenue", "How many rows have each city-product combination", "Unique values"]
    correct: [1]
    explain: "crosstab counts how often each pair occurs."
  - q: "How do you turn crosstab counts into row percentages?"
    kind: single
    options: ["normalize=\"index\"", "percent=True", "pct=\"rows\""]
    correct: [0]
    explain: "normalize=\"index\" makes each row sum to 1."
  - q: "What does `fill_value=0` do in pivot_table?"
    kind: single
    options: ["Removes empty rows", "Shows 0 instead of NaN for combinations with no data", "Starts counting at 0"]
    correct: [1]
    explain: "Missing combinations become 0, which is usually right for sums and counts."
---
If you have used Excel, you have probably used a **pivot table**: drag one field to the rows, another to the columns, and a number into the middle, and a summary table appears. Pandas has the same tool, `pivot_table`, plus `crosstab` for counting combinations. These are the fastest way to produce the cross-tabulated summaries that managers love: revenue by city and product, students by course and grade, tickets by team and priority.

The examples use this sales table:

```python
import pandas as pd

sales = pd.DataFrame({
    "month": ["Nov", "Nov", "Nov", "Dec", "Dec", "Dec", "Dec", "Dec"],
    "city": ["Lahore", "Karachi", "Lahore", "Lahore", "Karachi", "Multan", "Karachi", "Lahore"],
    "product": ["pen", "book", "book", "pen", "pen", "bag", "book", "bag"],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0, 24.0, 50.0],
})
print(sales)
```

```text
  month     city product  revenue
0   Nov   Lahore     pen     15.0
1   Nov  Karachi    book     36.0
2   Nov   Lahore    book     60.0
3   Dec   Lahore     pen     12.0
4   Dec  Karachi     pen     18.0
5   Dec   Multan     bag     25.0
6   Dec  Karachi    book     24.0
7   Dec   Lahore     bag     50.0
```

## A first pivot table

Choose what goes on the rows (`index`), across the top (`columns`), what to summarise (`values`) and how (`aggfunc`):

```python
import pandas as pd

sales = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Lahore", "Karachi", "Multan", "Karachi", "Lahore"],
    "product": ["pen", "book", "book", "pen", "pen", "bag", "book", "bag"],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0, 24.0, 50.0],
})
table = sales.pivot_table(index="city", columns="product", values="revenue", aggfunc="sum")
print(table)
```

```text
product   bag  book   pen
city                     
Karachi   NaN  60.0  18.0
Lahore   50.0  60.0  27.0
Multan   25.0   NaN   NaN
```

Each cell is the total revenue for one city and product. Combinations that never occur (no pens sold in Multan) are `NaN`.

## Filling gaps and adding totals

`fill_value=0` shows empty combinations as 0, and `margins=True` adds totals:

```python
import pandas as pd

sales = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Lahore", "Karachi", "Multan", "Karachi", "Lahore"],
    "product": ["pen", "book", "book", "pen", "pen", "bag", "book", "bag"],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0, 24.0, 50.0],
})
table = sales.pivot_table(
    index="city", columns="product", values="revenue",
    aggfunc="sum", fill_value=0, margins=True, margins_name="Total",
)
print(table)
```

```text
product   bag   book   pen  Total
city                             
Karachi   0.0   60.0  18.0   78.0
Lahore   50.0   60.0  27.0  137.0
Multan   25.0    0.0   0.0   25.0
Total    75.0  120.0  45.0  240.0
```

The `Total` row and column give the grand totals, just like a spreadsheet pivot.

## Other summaries

`aggfunc` accepts any statistic, or a list of them:

```python
import pandas as pd

sales = pd.DataFrame({
    "month": ["Nov", "Nov", "Nov", "Dec", "Dec", "Dec", "Dec", "Dec"],
    "city": ["Lahore", "Karachi", "Lahore", "Lahore", "Karachi", "Multan", "Karachi", "Lahore"],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0, 24.0, 50.0],
})
print(sales.pivot_table(index="city", columns="month", values="revenue", aggfunc="count", fill_value=0))
print(sales.pivot_table(index="city", values="revenue", aggfunc=["sum", "mean"]).round(1))
```

```text
month    Dec  Nov
city             
Karachi    2    1
Lahore     2    2
Multan     1    0
            sum    mean
        revenue revenue
city                   
Karachi    78.0    26.0
Lahore    137.0    34.2
Multan     25.0    25.0
```

The second table has no `columns`, so it is simply a grouped summary, equivalent to `groupby("city")["revenue"].agg(["sum", "mean"])`.

## Several row levels

`index` (and `columns`) can be lists, creating nested groups:

```python
import pandas as pd

sales = pd.DataFrame({
    "month": ["Nov", "Nov", "Nov", "Dec", "Dec", "Dec", "Dec", "Dec"],
    "city": ["Lahore", "Karachi", "Lahore", "Lahore", "Karachi", "Multan", "Karachi", "Lahore"],
    "product": ["pen", "book", "book", "pen", "pen", "bag", "book", "bag"],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0, 24.0, 50.0],
})
print(sales.pivot_table(index=["month", "city"], columns="product", values="revenue",
                        aggfunc="sum", fill_value=0))
```

```text
product         bag  book   pen
month city                     
Dec   Karachi   0.0  24.0  18.0
      Lahore   50.0   0.0  12.0
      Multan   25.0   0.0   0.0
Nov   Karachi   0.0  36.0   0.0
      Lahore    0.0  60.0  15.0
```

Notice that the months appear in alphabetical order (Dec before Nov). For a natural order, make the column an ordered category or use real dates.

## Crosstabs: counting combinations

`pd.crosstab` counts how often each pair of values occurs, which is ideal for survey answers and categories:

```python
import pandas as pd

students = pd.DataFrame({
    "course": ["Python", "Python", "Pandas", "Python", "Pandas", "C++", "Pandas", "Python"],
    "result": ["pass", "pass", "fail", "fail", "pass", "pass", "pass", "pass"],
})
print(pd.crosstab(students["course"], students["result"]))
print(pd.crosstab(students["course"], students["result"], margins=True))
```

```text
result  fail  pass
course            
C++        0     1
Pandas     1     2
Python     1     3
result  fail  pass  All
course                 
C++        0     1    1
Pandas     1     2    3
Python     1     3    4
All        2     6    8
```

### Percentages with normalize

`normalize` turns counts into shares: `"index"` makes each row add up to 1, `"columns"` each column, and `"all"` the whole table:

```python
import pandas as pd

students = pd.DataFrame({
    "course": ["Python", "Python", "Pandas", "Python", "Pandas", "C++", "Pandas", "Python"],
    "result": ["pass", "pass", "fail", "fail", "pass", "pass", "pass", "pass"],
})
pass_rates = pd.crosstab(students["course"], students["result"], normalize="index")
print((pass_rates * 100).round(1))
```

```text
result  fail   pass
course             
C++      0.0  100.0
Pandas  33.3   66.7
Python  25.0   75.0
```

Now the table reads directly as "pass rate per course".

`crosstab` can also summarise a value instead of counting, with `values` and `aggfunc`, which makes it work like `pivot_table` on separate Series.

## pivot: reshaping without aggregation

`pivot` (without `_table`) only rearranges data and does **not** summarise. It is for tables where each row-column combination appears exactly once:

```python
import pandas as pd

long = pd.DataFrame({
    "city": ["Lahore", "Lahore", "Karachi", "Karachi"],
    "month": ["Nov", "Dec", "Nov", "Dec"],
    "rain_mm": [5, 12, 1, 3],
})
print(long.pivot(index="city", columns="month", values="rain_mm"))
```

```text
month    Dec  Nov
city             
Karachi    3    1
Lahore    12    5
```

If a combination appeared twice, `pivot` would raise an error; `pivot_table` would sum or average the duplicates instead. The next page covers reshaping in more depth.

## Flattening a pivot for export

Pivot results have the row keys in the index and the column keys as column labels. `reset_index` produces a plain table ready to save:

```python
import pandas as pd

sales = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore"],
    "product": ["pen", "book", "book"],
    "revenue": [15.0, 36.0, 60.0],
})
table = sales.pivot_table(index="city", columns="product", values="revenue", aggfunc="sum", fill_value=0)
flat = table.reset_index()
flat.columns.name = None
print(flat)
```

```text
      city  book   pen
0  Karachi  36.0   0.0
1   Lahore  60.0  15.0
```

## Common mistakes

- **Forgetting `aggfunc`**: the default is the **mean**, not the sum, which surprises Excel users.
- **Using `pivot` with duplicate combinations**: use `pivot_table`.
- **Months or weekdays in alphabetical order**: use ordered categories or real dates.
- **Percentages in the wrong direction**: decide whether rows, columns or the whole table should add up to 100%.

## Summary

- `pivot_table(index, columns, values, aggfunc)` builds cross-tabulated summaries.
- `fill_value=0` fills empty combinations; `margins=True` adds totals.
- `aggfunc` can be any statistic or a list; the default is the mean.
- `pd.crosstab` counts combinations; `normalize` turns counts into shares.
- `pivot` only reshapes unique combinations; `reset_index` flattens results for export.
