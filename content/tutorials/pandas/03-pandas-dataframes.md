---
title: Pandas DataFrames
summary: Tables with labelled rows and columns - look at their shape, columns and types, pick columns, and understand how a DataFrame is built from Series.
chapter: Getting started
minutes: 12
quiz:
  - q: "What does `df.shape` return for a table with 100 rows and 5 columns?"
    kind: single
    options: ["(5, 100)", "(100, 5)", "500", "[100, 5]"]
    correct: [1]
    explain: "shape is (rows, columns)."
  - q: "What does `df[\"city\"]` return?"
    kind: single
    options: ["A DataFrame", "A Series (one column)", "A list", "A string"]
    correct: [1]
    explain: "Selecting one column with a single name gives a Series."
  - q: "What does `df[[\"city\", \"temp\"]]` return?"
    kind: single
    options: ["A Series", "A DataFrame with two columns", "An error"]
    correct: [1]
    explain: "A list of column names (double brackets) returns a DataFrame."
  - q: "Which attribute lists the type of every column?"
    kind: single
    options: ["df.types", "df.dtypes", "df.columns", "df.info"]
    correct: [1]
    explain: "df.dtypes is a Series with one dtype per column."
  - q: "What does `df.T` do?"
    kind: single
    options: ["Sorts the table", "Swaps rows and columns (transpose)", "Shows the first rows"]
    correct: [1]
    explain: "T is the transpose: rows become columns and columns become rows."
---
A **DataFrame** is the heart of Pandas: a two-dimensional table with labelled **rows** (the index) and labelled **columns**. Think of it as a spreadsheet you control with code, or as a dictionary of Series that all share the same row labels. Nearly everything you do in Pandas starts and ends with a DataFrame, so this page makes sure you are comfortable reading one and finding your way around it.

## Creating a DataFrame

The most common way to build a small DataFrame by hand is from a dictionary of lists. Each key becomes a column name, and each list becomes that column's values:

```python
import pandas as pd

df = pd.DataFrame({
    "name": ["Amina", "Bilal", "Chen", "Dara"],
    "city": ["Lahore", "Karachi", "Lahore", "Quetta"],
    "age": [24, 31, 28, 22],
    "score": [88.5, 72.0, 95.0, 61.5],
})
print(df)
```

```text
    name     city  age  score
0  Amina   Lahore   24   88.5
1  Bilal  Karachi   31   72.0
2   Chen   Lahore   28   95.0
3   Dara   Quetta   22   61.5
```

All lists must have the same length, because each position is one row. The next page shows other ways to create DataFrames; in real work you will usually **read** them from files.

## Anatomy of a DataFrame

```python
import pandas as pd

df = pd.DataFrame({
    "name": ["Amina", "Bilal", "Chen", "Dara"],
    "city": ["Lahore", "Karachi", "Lahore", "Quetta"],
    "age": [24, 31, 28, 22],
    "score": [88.5, 72.0, 95.0, 61.5],
})
print(df.shape)
print(list(df.columns))
print(list(df.index))
print(df.dtypes)
```

```text
(4, 4)
['name', 'city', 'age', 'score']
[0, 1, 2, 3]
name         str
city         str
age        int64
score    float64
dtype: object
```

- `shape` is `(rows, columns)`.
- `columns` holds the column labels; `index` holds the row labels.
- `dtypes` shows each column's type. Columns can have different types, but all values in one column share a type.

## Selecting columns

One column name in square brackets returns that column as a **Series**:

```python
import pandas as pd

df = pd.DataFrame({
    "name": ["Amina", "Bilal", "Chen", "Dara"],
    "city": ["Lahore", "Karachi", "Lahore", "Quetta"],
    "age": [24, 31, 28, 22],
})
ages = df["age"]
print(type(ages).__name__)
print(ages)
print(ages.mean())
```

```text
Series
0    24
1    31
2    28
3    22
Name: age, dtype: int64
26.25
```

A **list** of column names (note the double brackets) returns a smaller **DataFrame**:

```python
import pandas as pd

df = pd.DataFrame({
    "name": ["Amina", "Bilal", "Chen", "Dara"],
    "city": ["Lahore", "Karachi", "Lahore", "Quetta"],
    "age": [24, 31, 28, 22],
})
subset = df[["name", "age"]]
print(type(subset).__name__)
print(subset)
```

```text
DataFrame
    name  age
0  Amina   24
1  Bilal   31
2   Chen   28
3   Dara   22
```

You may also see `df.age` (dot notation). It works for simple names, but fails for names with spaces or names that clash with methods (a column called `count`, for example). Square brackets always work, so prefer them.

## Columns are Series

Every column is a Series that shares the DataFrame's index, so everything from the Series page works on a column:

```python
import pandas as pd

df = pd.DataFrame({
    "name": ["Amina", "Bilal", "Chen", "Dara"],
    "score": [88.5, 72.0, 95.0, 61.5],
})
print(df["score"].max())
print(df["score"] >= 70)
print(df["name"].str.upper().tolist())
```

```text
95.0
0     True
1     True
2     True
3    False
Name: score, dtype: bool
['AMINA', 'BILAL', 'CHEN', 'DARA']
```

## Adding a column

Assign to a new column name. A calculation on existing columns runs for every row:

```python
import pandas as pd

df = pd.DataFrame({
    "item": ["pen", "book", "bag"],
    "price": [1.5, 12.0, 25.0],
    "qty": [10, 2, 1],
})
df["total"] = df["price"] * df["qty"]
df["currency"] = "PKR"
print(df)
```

```text
   item  price  qty  total currency
0   pen    1.5   10   15.0      PKR
1  book   12.0    2   24.0      PKR
2   bag   25.0    1   25.0      PKR
```

A single value, like `"PKR"`, is repeated for every row. The adding columns page covers this in depth.

## Rows: a first look

Rows are selected with `.loc` (by label) and `.iloc` (by position). Selecting one row returns a Series whose index is the column names:

```python
import pandas as pd

df = pd.DataFrame({
    "name": ["Amina", "Bilal", "Chen"],
    "age": [24, 31, 28],
})
print(df.iloc[0])
print()
print(df.loc[2, "name"])
```

```text
name    Amina
age        24
Name: 0, dtype: object

Chen
```

The selecting page explains `.loc` and `.iloc` fully.

## Using a meaningful index

The default index (0, 1, 2, ...) is fine, but often one column naturally identifies each row. `set_index` makes it the index:

```python
import pandas as pd

df = pd.DataFrame({
    "code": ["PK", "IN", "BD"],
    "country": ["Pakistan", "India", "Bangladesh"],
    "capital": ["Islamabad", "New Delhi", "Dhaka"],
})
by_code = df.set_index("code")
print(by_code)
print(by_code.loc["BD", "capital"])
```

```text
         country    capital
code                       
PK      Pakistan  Islamabad
IN         India  New Delhi
BD    Bangladesh      Dhaka
Dhaka
```

## Transposing

`.T` swaps rows and columns, which is handy for viewing a wide table or a single record:

```python
import pandas as pd

df = pd.DataFrame({"min": [9, 11], "max": [22, 24]}, index=["Mon", "Tue"])
print(df)
print(df.T)
```

```text
     min  max
Mon    9   22
Tue   11   24
     Mon  Tue
min    9   11
max   22   24
```

## Common mistakes

- **Single versus double brackets.** `df["a"]` is a Series; `df[["a"]]` and `df[["a", "b"]]` are DataFrames.
- **Lists of different lengths** in the dictionary: Pandas raises `ValueError: All arrays must be of the same length`.
- **Using dot notation for every column.** It fails for names with spaces or that match method names.
- **Reading `shape` the wrong way round.** It is (rows, columns).

## Summary

- A DataFrame is a table: an index of row labels, column labels, and one Series per column.
- `shape`, `columns`, `index` and `dtypes` describe its structure.
- `df["col"]` gives a Series; `df[["a", "b"]]` gives a DataFrame.
- Assign to `df["new"]` to add a calculated column.
- `.loc` / `.iloc` select rows; `set_index` uses a column as row labels; `.T` transposes.
