---
title: Adding and changing columns
summary: Create calculated columns, conditional columns with where and np.select, rename and reorder columns, and chain changes with assign.
chapter: Exploring data
minutes: 12
quiz:
  - q: "How do you add a column that multiplies price by units?"
    kind: single
    options: ["df.add(\"total\")", "df[\"total\"] = df[\"price\"] * df[\"units\"]", "df.total = price * units"]
    correct: [1]
    explain: "Assigning a calculation on columns creates the new column for every row."
  - q: "What does `np.where(df[\"units\"] > 5, \"bulk\", \"single\")` produce?"
    kind: single
    options: ["The rows where units > 5", "\"bulk\" or \"single\" for every row depending on the condition", "An error"]
    correct: [1]
    explain: "np.where picks one of two values per row."
  - q: "What does `df.rename(columns={\"qty\": \"units\"})` do?"
    kind: single
    options: ["Copies the qty column", "Returns a DataFrame with qty renamed to units", "Deletes qty"]
    correct: [1]
    explain: "rename returns a new DataFrame with the new names."
  - q: "Why is assign() popular?"
    kind: single
    options: ["It is the only way to add columns", "It returns a new DataFrame, so several steps can be chained", "It is faster than []"]
    correct: [1]
    explain: "assign fits naturally into method chains."
  - q: "Which tool chooses between more than two outcomes based on several conditions?"
    kind: single
    options: ["np.where", "np.select", "df.choose"]
    correct: [1]
    explain: "np.select takes a list of conditions and a list of matching values, plus a default."
---
Raw data rarely contains every value you need. A sales table has units and prices but no revenue; a list of birthdays has no ages; scores have no grades. **Adding columns** that are calculated from existing ones is one of the most common steps in any analysis. Pandas makes it a one-line operation that runs on every row at once. This page also covers conditional columns, renaming, removing and reordering columns, and the `assign` method for clean, chained code.

## A calculated column

Assign the result of a calculation to a new column name:

```python
import pandas as pd

df = pd.DataFrame({
    "product": ["pen", "book", "bag"],
    "units": [10, 3, 2],
    "price": [1.5, 12.0, 25.0],
})
df["revenue"] = df["units"] * df["price"]
df["revenue_with_tax"] = (df["revenue"] * 1.17).round(2)
print(df)
```

```text
  product  units  price  revenue  revenue_with_tax
0     pen     10    1.5     15.0             17.55
1    book      3   12.0     36.0             42.12
2     bag      2   25.0     50.0             58.50
```

The calculation runs for every row, with no loop. If the name already exists, the column is replaced.

You can also add a constant, or build a column from text:

```python
import pandas as pd

df = pd.DataFrame({"first": ["Amina", "Bilal"], "last": ["Khan", "Ahmed"]})
df["country"] = "PK"
df["full_name"] = df["first"] + " " + df["last"]
df["initials"] = df["first"].str[0] + df["last"].str[0]
print(df)
```

```text
   first   last country    full_name initials
0  Amina   Khan      PK   Amina Khan       AK
1  Bilal  Ahmed      PK  Bilal Ahmed       BA
```

## Conditional columns with np.where

`np.where(condition, value_if_true, value_if_false)` picks one of two values for each row:

```python
import numpy as np
import pandas as pd

df = pd.DataFrame({"student": ["Amina", "Bilal", "Chen", "Dara"], "score": [88, 45, 72, 50]})
df["result"] = np.where(df["score"] >= 50, "pass", "fail")
print(df)
```

```text
  student  score result
0   Amina     88   pass
1   Bilal     45   fail
2    Chen     72   pass
3    Dara     50   pass
```

## Several outcomes with np.select

For more than two outcomes, `np.select` takes a list of conditions and a list of values. The first matching condition wins, and `default` covers everything else:

```python
import numpy as np
import pandas as pd

df = pd.DataFrame({"student": ["Amina", "Bilal", "Chen", "Dara"], "score": [88, 45, 72, 50]})
conditions = [df["score"] >= 80, df["score"] >= 65, df["score"] >= 50]
grades = ["A", "B", "C"]
df["grade"] = np.select(conditions, grades, default="F")
print(df)
```

```text
  student  score grade
0   Amina     88     A
1   Bilal     45     F
2    Chen     72     B
3    Dara     50     C
```

Number ranges like this can also be handled with `pd.cut`, covered on the binning page.

## Mapping values

`map` with a dictionary translates codes into labels (values not in the dictionary become `NaN`):

```python
import pandas as pd

df = pd.DataFrame({"code": ["LHE", "KHI", "ISB", "LHE"]})
names = {"LHE": "Lahore", "KHI": "Karachi", "ISB": "Islamabad"}
df["city"] = df["code"].map(names)
print(df)
```

```text
  code       city
0  LHE     Lahore
1  KHI    Karachi
2  ISB  Islamabad
3  LHE     Lahore
```

## Changing values in place

Use `.loc` with a condition to change only some rows:

```python
import pandas as pd

df = pd.DataFrame({"product": ["pen", "book", "bag"], "price": [1.5, 12.0, 25.0]})
df.loc[df["price"] > 10, "price"] = df["price"] * 0.9
print(df)
```

```text
  product  price
0     pen    1.5
1    book   10.8
2     bag   22.5
```

`clip` limits values to a range, which is handy for capping outliers:

```python
import pandas as pd

scores = pd.Series([-5, 40, 85, 130])
print(scores.clip(lower=0, upper=100).tolist())
```

```text
[0, 40, 85, 100]
```

## Renaming columns

`rename` takes a dictionary of old to new names. Messy headers can be cleaned for all columns at once through the `.columns.str` methods:

```python
import pandas as pd

df = pd.DataFrame({" Order ID": [1, 2], "Unit Price ": [1.5, 12.0], "QTY": [10, 3]})
df = df.rename(columns={"QTY": "units"})
df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")
print(df.columns.tolist())
```

```text
['order_id', 'unit_price', 'units']
```

Lower-case names with underscores (snake_case) are easiest to type and work with dot notation.

## Removing and reordering columns

```python
import pandas as pd

df = pd.DataFrame({"id": [1, 2], "temp": [22, 27], "notes": ["", ""], "city": ["Lahore", "Karachi"]})
df = df.drop(columns=["notes"])
df = df[["id", "city", "temp"]]
print(df)
moved = df.pop("temp")
df.insert(1, "temp", moved)
print(df.columns.tolist())
```

```text
   id     city  temp
0   1   Lahore    22
1   2  Karachi    27
['id', 'temp', 'city']
```

Selecting a list of columns is the simplest way to set the order. `pop` removes a column and returns it, and `insert` puts a column at a chosen position.

## assign: adding columns in a chain

`assign` returns a **new** DataFrame with extra columns, so you can chain several steps without repeating `df[...] =`. Inside `assign`, a `lambda` receives the DataFrame as it is at that step:

```python
import pandas as pd

sales = pd.DataFrame({
    "product": ["pen", "book", "bag"],
    "units": [10, 3, 2],
    "price": [1.5, 12.0, 25.0],
})
report = (
    sales
    .assign(revenue=lambda d: d["units"] * d["price"])
    .assign(share=lambda d: (d["revenue"] / d["revenue"].sum()).round(3))
    .sort_values("revenue", ascending=False)
)
print(report)
```

```text
  product  units  price  revenue  share
2     bag      2   25.0     50.0  0.495
1    book      3   12.0     36.0  0.356
0     pen     10    1.5     15.0  0.149
```

This style, called **method chaining**, reads from top to bottom like a recipe. Many Pandas users prefer it because each step is visible and nothing is changed by accident.

## Columns from dates

Dates are a rich source of new columns. With a datetime column, the `.dt` accessor gives its parts (the dates page covers this fully):

```python
import pandas as pd

df = pd.DataFrame({"ordered": pd.to_datetime(["2026-12-01", "2026-12-06", "2027-01-15"])})
df["month"] = df["ordered"].dt.month
df["weekday"] = df["ordered"].dt.day_name()
df["is_weekend"] = df["ordered"].dt.dayofweek >= 5
print(df)
```

```text
     ordered  month  weekday  is_weekend
0 2026-12-01     12  Tuesday       False
1 2026-12-06     12   Sunday        True
2 2027-01-15      1   Friday       False
```

## Avoid loops over rows

It can be tempting to loop over rows with `iterrows()` and build a column value by value. It works, but it is slow and long. Almost every calculation can be written with column operations, `np.where`, `np.select`, `map` or the `.str` and `.dt` accessors. Reach for those first.

## Common mistakes

- **Forgetting to assign** the result of `rename`, `drop` or `assign`: they return new DataFrames.
- **Using Python `if`** to choose values per row. Use `np.where` or `np.select`.
- **Joining text and numbers with +**: convert numbers with `.astype(str)` first.
- **Looping with `iterrows`** for something a vectorised expression can do.

## Summary

- `df["new"] = expression` adds a calculated column for every row.
- `np.where` chooses between two values; `np.select` between many; `map` translates codes.
- `df.loc[mask, col] = value` changes some rows; `clip` caps values.
- `rename`, `drop`, `pop`, `insert` and column lists rename, remove and reorder columns.
- `assign` adds columns in a chain, keeping each step readable.
