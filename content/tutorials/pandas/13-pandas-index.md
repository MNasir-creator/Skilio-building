---
title: Working with the index
summary: Understand row labels - set_index, reset_index, reindex, unique and duplicate labels, and multi-level indexes from grouping.
chapter: Exploring data
minutes: 11
quiz:
  - q: "What does `df.set_index(\"code\")` do?"
    kind: single
    options: ["Sorts by code", "Uses the code column as the row labels", "Adds a column called index"]
    correct: [1]
    explain: "set_index moves a column into the index."
  - q: "What does `reset_index()` do?"
    kind: single
    options: ["Deletes the index", "Moves the index back into a normal column and numbers rows 0, 1, 2...", "Sorts the index"]
    correct: [1]
    explain: "reset_index turns the labels back into a column; drop=True discards them instead."
  - q: "What does `reindex([\"a\", \"b\", \"z\"])` give for a label that does not exist?"
    kind: single
    options: ["An error", "A row of NaN", "The row is skipped"]
    correct: [1]
    explain: "reindex conforms to the new labels and fills unknown ones with NaN (or fill_value)."
  - q: "Where do you typically see a MultiIndex?"
    kind: single
    options: ["After grouping by two columns", "After reading a CSV", "After sorting"]
    correct: [0]
    explain: "groupby([\"a\", \"b\"]) produces an index with two levels."
  - q: "Why might a unique index be useful?"
    kind: single
    options: ["It looks nicer", "Each label points to exactly one row, so lookups and alignment are reliable", "It saves memory always"]
    correct: [1]
    explain: "Duplicate labels make loc return several rows and can make alignment surprising."
---
Every DataFrame and Series has an **index**: the labels on the left that identify each row. So far it has mostly been the default 0, 1, 2, ... But the index is more than numbering. Pandas uses it to **look up** rows with `.loc`, to **align** data when you combine tables, and to label the results of grouping. Choosing a good index makes code shorter and safer; misunderstanding it causes some of the most confusing Pandas bugs. This page explains how to set, reset and reshape the index.

## The default index

```python
import pandas as pd

df = pd.DataFrame({
    "code": ["PK", "IN", "BD", "LK"],
    "country": ["Pakistan", "India", "Bangladesh", "Sri Lanka"],
    "population_m": [241, 1438, 173, 22],
})
print(df)
print(df.index)
```

```text
  code     country  population_m
0   PK    Pakistan           241
1   IN       India          1438
2   BD  Bangladesh           173
3   LK   Sri Lanka            22
RangeIndex(start=0, stop=4, step=1)
```

A `RangeIndex` is the memory-efficient default: just "0 to n-1".

## set_index: a column becomes the labels

When one column identifies each row, make it the index. Lookups then read naturally:

```python
import pandas as pd

df = pd.DataFrame({
    "code": ["PK", "IN", "BD", "LK"],
    "country": ["Pakistan", "India", "Bangladesh", "Sri Lanka"],
    "population_m": [241, 1438, 173, 22],
})
by_code = df.set_index("code")
print(by_code)
print(by_code.loc["BD", "country"])
print(by_code.loc[["PK", "LK"], "population_m"].sum())
```

```text
         country  population_m
code                          
PK      Pakistan           241
IN         India          1438
BD    Bangladesh           173
LK     Sri Lanka            22
Bangladesh
263
```

## reset_index: labels back into a column

`reset_index` does the opposite: the index becomes an ordinary column again and the rows are renumbered. `drop=True` throws the old labels away instead:

```python
import pandas as pd

df = pd.DataFrame(
    {"country": ["Pakistan", "India", "Bangladesh"], "population_m": [241, 1438, 173]},
    index=pd.Index(["PK", "IN", "BD"], name="code"),
)
print(df.reset_index())
top = df.sort_values("population_m", ascending=False)
print(top.reset_index(drop=True))
```

```text
  code     country  population_m
0   PK    Pakistan           241
1   IN       India          1438
2   BD  Bangladesh           173
      country  population_m
0       India          1438
1    Pakistan           241
2  Bangladesh           173
```

`reset_index(drop=True)` is often used after sorting or filtering, when the old row numbers have no meaning and gaps like 0, 3, 7 would only confuse.

## The index aligns data

When you combine two Series or DataFrames, Pandas matches rows by **label**:

```python
import pandas as pd

population = pd.Series({"PK": 241, "IN": 1438, "BD": 173})
area = pd.Series({"BD": 148, "PK": 882, "IN": 3287})   # thousand km², different order
density = (population * 1000 / area).round(0)
print(density)
```

```text
BD    1169.0
IN     437.0
PK     273.0
dtype: float64
```

Even though `area` lists the countries in a different order, each population is divided by the right area. With plain Python lists, a different order would silently produce wrong answers.

## reindex: conform to new labels

`reindex` returns the data arranged in a given list of labels. Labels that did not exist get `NaN`, or a `fill_value` you choose. This is perfect for filling in missing days or categories:

```python
import pandas as pd

sales = pd.Series({"Mon": 12, "Tue": 7, "Thu": 9})
week = ["Mon", "Tue", "Wed", "Thu", "Fri"]
print(sales.reindex(week))
print(sales.reindex(week, fill_value=0).tolist())
```

```text
Mon    12.0
Tue     7.0
Wed     NaN
Thu     9.0
Fri     NaN
dtype: float64
[12, 7, 0, 9, 0]
```

## Naming and renaming the index

```python
import pandas as pd

df = pd.DataFrame({"temp": [22, 27]}, index=["Lahore", "Karachi"])
df.index.name = "city"
print(df)
print(df.rename(index={"Karachi": "KHI"}))
```

```text
         temp
city         
Lahore     22
Karachi    27
        temp
city        
Lahore    22
KHI       27
```

A named index becomes a properly named column when you `reset_index`.

## Unique and duplicate labels

Labels do not have to be unique, but duplicates make `.loc` return several rows and can make results surprising. Check with `is_unique`:

```python
import pandas as pd

df = pd.DataFrame({"city": ["Lahore", "Karachi", "Lahore"], "units": [10, 3, 5]}).set_index("city")
print(df.index.is_unique)
print(df.loc["Lahore"])
print(df.index.duplicated().tolist())
```

```text
False
        units
city         
Lahore     10
Lahore      5
[False, False, True]
```

If a column should identify rows uniquely (an order ID, an email), checking `is_unique` after `set_index` is a cheap data-quality test.

## Dates as the index

A datetime index unlocks time-based selection: whole months with a partial date string, and ranges of dates:

```python
import pandas as pd

temps = pd.Series(
    [22, 24, 19, 18, 25],
    index=pd.to_datetime(["2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03"]),
)
print(temps.loc["2026-12"])
print(temps.loc["2026-11-30":"2026-12-01"].tolist())
```

```text
2026-12-01    19
2026-12-02    18
2026-12-03    25
dtype: int64
[24, 19]
```

The time series page builds on this.

## MultiIndex: several levels

Grouping by two columns produces an index with two **levels**, called a **MultiIndex**:

```python
import pandas as pd

sales = pd.DataFrame({
    "city": ["Lahore", "Lahore", "Karachi", "Karachi", "Lahore"],
    "product": ["pen", "book", "pen", "book", "pen"],
    "units": [10, 5, 3, 4, 7],
})
summary = sales.groupby(["city", "product"])["units"].sum()
print(summary)
print(summary.loc["Lahore"])
print(summary.loc[("Karachi", "book")])
```

```text
city     product
Karachi  book        4
         pen         3
Lahore   book        5
         pen        17
Name: units, dtype: int64
product
book     5
pen     17
Name: units, dtype: int64
4
```

Select the outer level with one label, or both levels with a tuple. Two common ways to make a MultiIndex easier to work with:

```python
import pandas as pd

sales = pd.DataFrame({
    "city": ["Lahore", "Lahore", "Karachi", "Karachi", "Lahore"],
    "product": ["pen", "book", "pen", "book", "pen"],
    "units": [10, 5, 3, 4, 7],
})
summary = sales.groupby(["city", "product"])["units"].sum()
print(summary.reset_index())
print(summary.unstack())
```

```text
      city product  units
0  Karachi    book      4
1  Karachi     pen      3
2   Lahore    book      5
3   Lahore     pen     17
product  book  pen
city              
Karachi     4    3
Lahore      5   17
```

`reset_index` turns the levels back into columns (a "tidy" table); `unstack` moves the inner level into columns (a cross-table). The reshaping page goes further.

## Common mistakes

- **Using `.loc[0]` after sorting or filtering**, expecting the first row: labels move with their rows. Use `.iloc[0]` or reset the index.
- **Forgetting that `set_index` and `reset_index` return new DataFrames.**
- **Unexpected NaN after combining data**, because the labels do not match. Check both indexes.
- **Duplicate labels** where you expected one row per key. Check `index.is_unique`.

## Summary

- The index labels rows; Pandas uses it for lookup, alignment and grouping results.
- `set_index(col)` makes a column the labels; `reset_index()` moves them back (or drops them).
- Operations align on labels, so order differences do not matter.
- `reindex` conforms to a list of labels, filling gaps with NaN or `fill_value`.
- `index.is_unique` checks for duplicates; a datetime index allows date-based slicing.
- Grouping by several columns gives a MultiIndex; `reset_index` and `unstack` flatten it.
