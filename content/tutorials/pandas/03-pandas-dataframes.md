---
title: Pandas DataFrames
summary: Create tables, add columns and read their shape.
chapter: Basics
minutes: 7
quiz:
  - q: "How do you select the column `price` from a DataFrame `df`?"
    kind: single
    options: ["df(price)", "df[\"price\"]", "df.price()"]
    correct: [1]
    explain: "df[\"price\"] returns the column as a Series."
  - q: "What does `df.shape` return for a table with 100 rows and 4 columns?"
    kind: single
    options: ["(4, 100)", "(100, 4)", "400"]
    correct: [1]
    explain: "shape is (rows, columns)."
---
A **DataFrame** is a table. Create one from a dictionary of columns:

```python
import pandas as pd

df = pd.DataFrame({
    "product": ["tea", "coffee", "juice"],
    "price": [80, 250, 150],
    "sold": [30, 12, 20],
})
print(df)
```

```text
  product  price  sold
0     tea     80    30
1  coffee    250    12
2   juice    150    20
```

## Size and columns

```python
print(df.shape)     # (3, 3) → rows, columns
print(df.columns)   # Index(['product', 'price', 'sold'], dtype='object')
print(len(df))      # 3 rows
```

## Selecting columns

```python
print(df["price"])            # one column (a Series)
print(df[["product", "sold"]])  # several columns (a DataFrame)
```

## Adding a column

```python
df["revenue"] = df["price"] * df["sold"]
print(df)
```

```text
  product  price  sold  revenue
0     tea     80    30     2400
1  coffee    250    12     3000
2   juice    150    20     3000
```

## Sorting

```python
print(df.sort_values("revenue", ascending=False))
```

## Removing a column

```python
df = df.drop(columns=["sold"])
```
