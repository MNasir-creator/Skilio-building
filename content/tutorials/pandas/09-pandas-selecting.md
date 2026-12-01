---
title: Selecting rows and columns
summary: Pick exactly the data you need with [], loc and iloc - single values, rows, columns, slices and changing values safely.
chapter: Exploring data
minutes: 13
quiz:
  - q: "What is the difference between .loc and .iloc?"
    kind: single
    options: ["None", ".loc uses labels; .iloc uses integer positions", ".loc is for columns, .iloc for rows"]
    correct: [1]
    explain: "loc = label-based, iloc = integer position-based."
  - q: "Does `df.loc[0:2]` include the row labelled 2?"
    kind: single
    options: ["Yes, label slices include the end", "No, it stops before 2"]
    correct: [0]
    explain: "With .loc, both ends of a slice are included. With .iloc, the end is excluded."
  - q: "How do you get the value in row label 3, column \"price\"?"
    kind: single
    options: ["df[3, \"price\"]", "df.loc[3, \"price\"]", "df.price(3)"]
    correct: [1]
    explain: "df.loc[row_label, column_label] returns one value."
  - q: "What does `df.iloc[:, 0]` return?"
    kind: single
    options: ["The first row", "The first column", "The first value"]
    correct: [1]
    explain: "\":\" means all rows; 0 is the first column position."
  - q: "How do you change the price of every row where city is \"Quetta\"?"
    kind: single
    options: ["df[df.city == \"Quetta\"][\"price\"] = 5", "df.loc[df[\"city\"] == \"Quetta\", \"price\"] = 5", "df.price.Quetta = 5"]
    correct: [1]
    explain: "Use one .loc call with the row condition and the column; chained brackets do not change df."
---
Selecting data is what you will do most often in Pandas: "show me these columns", "give me the rows for Lahore", "what was the price in row 42?". Pandas offers three tools, and knowing which to use is the difference between clear code and confusing bugs. Square brackets `[]` are the quick way to pick columns. `.loc` selects by **labels** (row and column names). `.iloc` selects by **integer positions** (like list indexes). This page covers all three.

The examples use this table, with order IDs as the row labels:

```python
import pandas as pd

df = pd.DataFrame(
    {
        "city": ["Lahore", "Karachi", "Lahore", "Multan", "Quetta"],
        "product": ["pen", "book", "book", "pen", "bag"],
        "units": [10, 3, 5, 8, 1],
        "price": [1.5, 12.0, 12.0, 1.5, 25.0],
    },
    index=[101, 102, 103, 104, 105],
)
print(df)
```

```text
        city product  units  price
101   Lahore     pen     10    1.5
102  Karachi    book      3   12.0
103   Lahore    book      5   12.0
104   Multan     pen      8    1.5
105   Quetta     bag      1   25.0
```

## Square brackets: columns

`df["col"]` returns one column as a Series; a list returns a DataFrame:

```python
import pandas as pd

df = pd.DataFrame(
    {"city": ["Lahore", "Karachi", "Lahore"], "units": [10, 3, 5], "price": [1.5, 12.0, 12.0]},
    index=[101, 102, 103],
)
print(df["units"])
print(df[["city", "price"]])
```

```text
101    10
102     3
103     5
Name: units, dtype: int64
        city  price
101   Lahore    1.5
102  Karachi   12.0
103   Lahore   12.0
```

Square brackets with a **slice** select rows by position (`df[0:2]`), and with a **boolean condition** they filter rows (next page). For anything else, use `.loc` or `.iloc`, which say clearly what you mean.

## .loc: selecting by label

The general form is `df.loc[rows, columns]`. Each part can be a single label, a list of labels, a slice of labels or a condition:

```python
import pandas as pd

df = pd.DataFrame(
    {
        "city": ["Lahore", "Karachi", "Lahore", "Multan", "Quetta"],
        "product": ["pen", "book", "book", "pen", "bag"],
        "units": [10, 3, 5, 8, 1],
        "price": [1.5, 12.0, 12.0, 1.5, 25.0],
    },
    index=[101, 102, 103, 104, 105],
)
print(df.loc[103])
print()
print(df.loc[103, "price"])
print()
print(df.loc[[101, 105], ["city", "units"]])
```

```text
city       Lahore
product      book
units           5
price        12.0
Name: 103, dtype: object

12.0

       city  units
101  Lahore     10
105  Quetta      1
```

- One row label gives the row as a Series.
- A row label and a column label give a single value.
- Lists of labels give a smaller DataFrame.

### Slices with .loc include both ends

```python
import pandas as pd

df = pd.DataFrame(
    {
        "city": ["Lahore", "Karachi", "Lahore", "Multan", "Quetta"],
        "product": ["pen", "book", "book", "pen", "bag"],
        "units": [10, 3, 5, 8, 1],
        "price": [1.5, 12.0, 12.0, 1.5, 25.0],
    },
    index=[101, 102, 103, 104, 105],
)
print(df.loc[102:104, "city":"units"])
print(df.loc[:, "units":])
```

```text
        city product  units
102  Karachi    book      3
103   Lahore    book      5
104   Multan     pen      8
     units  price
101     10    1.5
102      3   12.0
103      5   12.0
104      8    1.5
105      1   25.0
```

With labels, `102:104` includes 104 and `"city":"units"` includes `units`. A bare `:` means "everything" in that position.

## .iloc: selecting by position

`.iloc` works like Python list indexing: positions start at 0, negative positions count from the end, and slices **exclude** the end:

```python
import pandas as pd

df = pd.DataFrame(
    {
        "city": ["Lahore", "Karachi", "Lahore", "Multan", "Quetta"],
        "product": ["pen", "book", "book", "pen", "bag"],
        "units": [10, 3, 5, 8, 1],
        "price": [1.5, 12.0, 12.0, 1.5, 25.0],
    },
    index=[101, 102, 103, 104, 105],
)
print(df.iloc[0])
print()
print(df.iloc[-1, 0])
print()
print(df.iloc[1:3, [0, 2]])
print()
print(df.iloc[:, -1].tolist())
```

```text
city       Lahore
product       pen
units          10
price         1.5
Name: 101, dtype: object

Quetta

        city  units
102  Karachi      3
103   Lahore      5

[1.5, 12.0, 12.0, 1.5, 25.0]
```

`.iloc` ignores the labels completely, which makes it ideal for "the first five rows" or "the last column", whatever the labels are.

## Single values: .at and .iat

For one value, `.at` (labels) and `.iat` (positions) are slightly faster and make the intent obvious:

```python
import pandas as pd

df = pd.DataFrame({"city": ["Lahore", "Karachi"], "units": [10, 3]}, index=[101, 102])
print(df.at[102, "city"])
print(df.iat[0, 1])
```

```text
Karachi
10
```

## Selecting with a condition inside .loc

A boolean mask in the row position keeps the matching rows, and you can choose columns at the same time:

```python
import pandas as pd

df = pd.DataFrame(
    {
        "city": ["Lahore", "Karachi", "Lahore", "Multan", "Quetta"],
        "product": ["pen", "book", "book", "pen", "bag"],
        "units": [10, 3, 5, 8, 1],
    },
    index=[101, 102, 103, 104, 105],
)
print(df.loc[df["city"] == "Lahore", ["product", "units"]])
```

```text
    product  units
101     pen     10
103    book      5
```

Filtering gets its own page next, with many more conditions.

## Changing values

Use `.loc` (or `.at`) with the row and column in **one** call to change values in the original DataFrame:

```python
import pandas as pd

df = pd.DataFrame(
    {"city": ["Lahore", "Karachi", "Quetta"], "price": [1.5, 12.0, 25.0]},
    index=[101, 102, 103],
)
df.loc[102, "price"] = 11.0
df.loc[df["city"] == "Quetta", "price"] = df["price"] * 0.9
df.loc[104] = ["Multan", 2.0]
print(df)
```

```text
        city  price
101   Lahore    1.5
102  Karachi   11.0
103   Quetta   22.5
104   Multan    2.0
```

The last line shows that assigning to a new row label adds a row.

### Avoid chained indexing

Writing two sets of brackets in a row, such as `df[df["city"] == "Quetta"]["price"] = 5`, first creates a filtered **copy** and then changes the copy, so the original never changes. In Pandas 3 this never works (in older versions it gave a `SettingWithCopyWarning` and sometimes worked). Always use a single `.loc[rows, column]`:

```python
import pandas as pd

df = pd.DataFrame({"city": ["Lahore", "Quetta"], "price": [1.5, 25.0]})
df[df["city"] == "Quetta"]["price"] = 5          # changes a temporary copy only
print(df["price"].tolist())
df.loc[df["city"] == "Quetta", "price"] = 5      # changes df
print(df["price"].tolist())
```

```text
[1.5, 25.0]
[1.5, 5.0]
```

## Selecting columns by type or name

```python
import pandas as pd

df = pd.DataFrame({
    "city": ["Lahore", "Karachi"],
    "units_jan": [10, 3],
    "units_feb": [7, 6],
    "price": [1.5, 12.0],
})
print(df.select_dtypes(include="number").columns.tolist())
print(df.filter(like="units").columns.tolist())
print(df.drop(columns=["price"]).columns.tolist())
```

```text
['units_jan', 'units_feb', 'price']
['units_jan', 'units_feb']
['city', 'units_jan', 'units_feb']
```

- `select_dtypes` picks columns by type, for example all numeric columns.
- `filter(like=...)` picks columns whose names contain some text.
- `drop(columns=...)` returns everything except the listed columns.

## Which tool when?

| You want | Use |
|---|---|
| one or more columns | `df["col"]`, `df[["a", "b"]]` |
| rows and columns by name | `df.loc[rows, cols]` |
| rows and columns by position | `df.iloc[rows, cols]` |
| one value | `df.at[row, col]` / `df.iat[i, j]` |
| to change values | `df.loc[rows, col] = value` |

## Common mistakes

- **Mixing up labels and positions** when the index is numbers. `df.loc[0]` means "the row labelled 0", which may not be the first row after sorting or filtering.
- **Forgetting that `.loc` slices include the end** while `.iloc` slices do not.
- **Chained indexing** when changing values. Use one `.loc` call.
- **`KeyError`** from a misspelled column name: check `df.columns`.

## Summary

- `[]` selects columns (and filters rows with conditions).
- `.loc[rows, cols]` selects by labels; slices include both ends.
- `.iloc[rows, cols]` selects by integer positions; slices exclude the end.
- `.at` and `.iat` get single values quickly.
- Change data with a single `.loc[rows, col] = value`, never chained brackets.
- `select_dtypes`, `filter` and `drop` choose columns by type or name.
