---
title: Reshaping data - melt, pivot, stack
summary: Switch between wide and long tables with melt, pivot, stack and unstack, explode list columns, and understand tidy data.
chapter: Analysis
minutes: 11
quiz:
  - q: "What does melt do?"
    kind: single
    options: ["Joins two tables", "Turns wide columns into long rows (one row per value)", "Removes duplicates"]
    correct: [1]
    explain: "melt unpivots: columns such as Jan, Feb, Mar become values in a single month column."
  - q: "Which shape do groupby, plotting and most analysis tools prefer?"
    kind: single
    options: ["Wide (one column per month)", "Long / tidy (one row per observation)"]
    correct: [1]
    explain: "Tidy data has one row per observation and one column per variable."
  - q: "What is the reverse of melt?"
    kind: single
    options: ["pivot", "explode", "concat"]
    correct: [0]
    explain: "pivot (or pivot_table) turns long data back into wide data."
  - q: "What does `unstack()` do to a Series with a two-level index?"
    kind: single
    options: ["Sorts it", "Moves the inner index level into columns", "Removes a level"]
    correct: [1]
    explain: "unstack turns the last index level into columns; stack does the opposite."
  - q: "What does `explode(\"tags\")` do when tags holds lists?"
    kind: single
    options: ["Deletes the lists", "Gives each list item its own row", "Joins the lists into text"]
    correct: [1]
    explain: "explode creates one row per list element, repeating the other columns."
---
The same information can be laid out in different **shapes**. A spreadsheet from finance might have one row per product and one column per month (**wide** format). A database export might have one row per product per month (**long** format). Humans often find wide tables easier to read; Pandas, plotting libraries and most analysis steps work best with long, "tidy" data. Switching between the two is called **reshaping**, and it is a daily task for analysts.

## Wide versus long

```python
import pandas as pd

wide = pd.DataFrame({
    "product": ["pen", "book", "bag"],
    "Jan": [120, 30, 12],
    "Feb": [100, 45, 15],
    "Mar": [140, 38, 9],
})
print(wide)
```

```text
  product  Jan  Feb  Mar
0     pen  120  100  140
1    book   30   45   38
2     bag   12   15    9
```

This wide table is easy to read, but asking "which month sold the most in total?" or "plot sales over time" is awkward, because the months are column names rather than values.

## Tidy data

A table is **tidy** when:

1. each **variable** is a column (product, month, units);
2. each **observation** is a row (one product in one month);
3. each value has its own cell.

Tidy data works smoothly with `groupby`, filtering and plotting, which is why reshaping to long format is so common.

## melt: wide to long

`melt` keeps some identifier columns (`id_vars`) and turns the remaining columns into two: one for the old column names and one for their values:

```python
import pandas as pd

wide = pd.DataFrame({
    "product": ["pen", "book", "bag"],
    "Jan": [120, 30, 12],
    "Feb": [100, 45, 15],
    "Mar": [140, 38, 9],
})
long = wide.melt(id_vars="product", var_name="month", value_name="units")
print(long)
print(long.groupby("month", sort=False)["units"].sum())
```

```text
  product month  units
0     pen   Jan    120
1    book   Jan     30
2     bag   Jan     12
3     pen   Feb    100
4    book   Feb     45
5     bag   Feb     15
6     pen   Mar    140
7    book   Mar     38
8     bag   Mar      9
month
Jan    162
Feb    160
Mar    187
Name: units, dtype: int64
```

Now monthly totals are a simple `groupby`, and the data is ready for a line chart with one line per product. `sort=False` keeps the months in their original order instead of alphabetical.

`value_vars` lets you melt only some columns:

```python
import pandas as pd

wide = pd.DataFrame({"product": ["pen", "book"], "Jan": [120, 30], "Feb": [100, 45], "notes": ["", "new"]})
print(wide.melt(id_vars="product", value_vars=["Jan", "Feb"], var_name="month", value_name="units"))
```

```text
  product month  units
0     pen   Jan    120
1    book   Jan     30
2     pen   Feb    100
3    book   Feb     45
```

## pivot: long to wide

`pivot` is the reverse: choose which column becomes the rows, which becomes the columns and which fills the cells:

```python
import pandas as pd

long = pd.DataFrame({
    "product": ["pen", "pen", "book", "book"],
    "month": ["Jan", "Feb", "Jan", "Feb"],
    "units": [120, 100, 30, 45],
})
wide = long.pivot(index="product", columns="month", values="units")
print(wide)
print(wide[["Jan", "Feb"]])
```

```text
month    Feb  Jan
product          
book      45   30
pen      100  120
month    Jan  Feb
product          
book      30   45
pen      120  100
```

Column order follows alphabetical order; select the columns in the order you want, as in the last line. If some product-month pair appeared twice, `pivot` would raise an error; use `pivot_table` with an `aggfunc` to combine them (pivot tables page).

## stack and unstack

`stack` and `unstack` move labels between the index and the columns. `unstack` takes the inner level of a row index and spreads it across the columns; `stack` folds columns back into the row index:

```python
import pandas as pd

sales = pd.DataFrame({
    "city": ["Lahore", "Lahore", "Karachi", "Karachi"],
    "product": ["pen", "book", "pen", "book"],
    "units": [10, 5, 12, 3],
})
s = sales.set_index(["city", "product"])["units"]
print(s)
table = s.unstack()
print(table)
print(table.stack())
```

```text
city     product
Lahore   pen        10
         book        5
Karachi  pen        12
         book        3
Name: units, dtype: int64
product  book  pen
city              
Karachi     3   12
Lahore      5   10
city     product
Karachi  book        3
         pen        12
Lahore   book        5
         pen        10
dtype: int64
```

They are especially useful right after a `groupby` with several keys, as on the groupby page.

## Splitting one column into several variables

Sometimes several variables are hidden in column names, such as `sales_2025` and `sales_2026`. Melt first, then split the name:

```python
import pandas as pd

wide = pd.DataFrame({
    "city": ["Lahore", "Karachi"],
    "sales_2025": [100, 80],
    "sales_2026": [130, 95],
    "returns_2026": [4, 2],
})
long = wide.melt(id_vars="city", var_name="measure_year", value_name="value")
long[["measure", "year"]] = long["measure_year"].str.split("_", expand=True)
print(long.drop(columns="measure_year"))
```

```text
      city  value  measure  year
0   Lahore    100    sales  2025
1  Karachi     80    sales  2025
2   Lahore    130    sales  2026
3  Karachi     95    sales  2026
4   Lahore      4  returns  2026
5  Karachi      2  returns  2026
```

`pd.wide_to_long` can do this in one call for regular naming patterns, but melt plus split is easier to understand and adapt.

## explode: one row per list item

When a column contains **lists** (common with JSON and survey data where people tick several options), `explode` gives each item its own row:

```python
import pandas as pd

learners = pd.DataFrame({
    "name": ["Amina", "Bilal", "Chen"],
    "skills": [["python", "sql"], ["excel"], ["python", "pandas", "sql"]],
})
by_skill = learners.explode("skills")
print(by_skill)
print(by_skill["skills"].value_counts())
```

```text
    name  skills
0  Amina  python
0  Amina     sql
1  Bilal   excel
2   Chen  python
2   Chen  pandas
2   Chen     sql
skills
python    2
sql       2
excel     1
pandas    1
Name: count, dtype: int64
```

If the lists arrive as text such as `"python,sql"`, split them first with `str.split(",")`.

## Transposing

For a quick swap of rows and columns, `.T` transposes the whole table:

```python
import pandas as pd

summary = pd.DataFrame({"mean": [12.5, 30.0], "max": [20, 45]}, index=["units", "price"])
print(summary.T)
```

```text
      units  price
mean   12.5   30.0
max    20.0   45.0
```

## Choosing a shape

| Task | Best shape |
|---|---|
| Group, filter, plot over time | long (tidy) |
| Show a report to people | wide (pivot) |
| Compare months side by side | wide |
| Store in a database | long |

A typical workflow is: load wide data, `melt` it to long, analyse, then `pivot` the result to wide for the final report.

## Common mistakes

- **Analysing wide data with loops over columns** instead of melting it first.
- **Using `pivot` when combinations repeat**, which raises an error; use `pivot_table`.
- **Losing month order** after reshaping: use `sort=False`, select columns in order, or use real dates.
- **Forgetting `id_vars` in `melt`**, which melts the identifier columns too.

## Summary

- Wide tables have one column per category; long (tidy) tables have one row per observation.
- `melt(id_vars, var_name, value_name)` goes from wide to long; `pivot(index, columns, values)` goes back.
- `stack` / `unstack` move labels between the index and the columns.
- Split combined column names after melting; `explode` expands list columns into rows.
- Analyse in long format, present in wide format.
