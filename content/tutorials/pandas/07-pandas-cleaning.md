---
title: Pandas cleaning data
summary: Missing values, duplicates, wrong types and renaming.
chapter: Working with data
minutes: 8
quiz:
  - q: "Which method counts missing values in each column?"
    kind: single
    options: ["df.missing()", "df.isna().sum()", "df.count_null()"]
    correct: [1]
    explain: "isna() marks missing cells as True; sum() counts them per column."
  - q: "What does `df.drop_duplicates()` do?"
    kind: single
    options: ["Removes rows that are exact copies of an earlier row", "Removes every row with a missing value", "Removes duplicate columns"]
    correct: [0]
    explain: "drop_duplicates() keeps the first occurrence of each repeated row."
---
Real data is messy. Cleaning usually takes more time than the analysis itself.

```python
import pandas as pd
import numpy as np

df = pd.DataFrame({
    "name": ["Ali", "Sara", "Sara", "Omar"],
    "age": [23, np.nan, np.nan, 40],
    "salary": ["50000", "62000", "62000", "n/a"],
})
```

## Finding missing values

```python
print(df.isna().sum())
```

```text
name      0
age       2
salary    0
dtype: int64
```

## Handling missing values

```python
df_dropped = df.dropna()                  # remove rows with any missing value
df["age"] = df["age"].fillna(df["age"].median())  # or fill them in
```

Choose carefully: dropping rows loses data; filling can hide problems.

## Duplicates

```python
print(df.duplicated().sum())   # 1
df = df.drop_duplicates()
```

## Fixing types

`salary` is text, and `"n/a"` is not a number. `to_numeric` with `errors="coerce"` turns bad values into missing values:

```python
df["salary"] = pd.to_numeric(df["salary"], errors="coerce")
print(df["salary"].dtype)   # float64
```

## Renaming and tidying text

```python
df = df.rename(columns={"salary": "salary_pkr"})
df["name"] = df["name"].str.strip().str.title()
```
