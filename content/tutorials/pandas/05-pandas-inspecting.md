---
title: Pandas inspecting data
summary: head, info, describe and value_counts.
chapter: Getting data
minutes: 6
quiz:
  - q: "Which method shows column types and how many values are missing?"
    kind: single
    options: ["df.head()", "df.info()", "df.describe()"]
    correct: [1]
    explain: "info() lists each column's type and non-null count."
  - q: "What does `df.head()` show by default?"
    kind: single
    options: ["The first 5 rows", "The column names only", "The last row"]
    correct: [0]
    explain: "head() shows the first 5 rows; head(10) shows 10."
---
Before analysing data, look at it. These methods answer: *What is in here? Is anything wrong?*

```python
import pandas as pd

df = pd.DataFrame({
    "name": ["Ali", "Sara", "Omar", "Hina", "Zara", "Bilal"],
    "age": [23, 31, None, 27, 22, 35],
    "city": ["Lahore", "Karachi", "Lahore", "Quetta", "Lahore", "Karachi"],
})
```

## First and last rows

```python
print(df.head())     # first 5 rows
print(df.tail(2))    # last 2 rows
```

## Structure: info()

```python
df.info()
```

```text
<class 'pandas.core.frame.DataFrame'>
RangeIndex: 6 entries, 0 to 5
Data columns (total 3 columns):
 #   Column  Non-Null Count  Dtype
---  ------  --------------  -----
 0   name    6 non-null      object
 1   age     5 non-null      float64
 2   city    6 non-null      object
```

`age` has 5 non-null values out of 6: one is **missing**.

## Statistics: describe()

```python
print(df.describe())   # count, mean, std, min, quartiles, max of number columns
```

## Counting categories

```python
print(df["city"].value_counts())
```

```text
city
Lahore     3
Karachi    2
Quetta     1
Name: count, dtype: int64
```
