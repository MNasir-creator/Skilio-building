---
title: Pandas Series
summary: One labelled column of data.
chapter: Basics
minutes: 6
quiz:
  - q: "With `s = pd.Series([4, 7, 1], index=[\"a\", \"b\", \"c\"])`, what is `s[\"b\"]`?"
    kind: single
    options: ["4", "7", "1"]
    correct: [1]
    explain: "You can read a value by its label."
  - q: "What does `s.mean()` return for the Series [4, 7, 1]?"
    kind: single
    options: ["4.0", "12", "7"]
    correct: [0]
    explain: "(4 + 7 + 1) / 3 = 4.0"
---
A **Series** is a single column of values with an **index** (labels).

```python
import pandas as pd

s = pd.Series([4, 7, 1])
print(s)
```

```text
0    4
1    7
2    1
dtype: int64
```

## Custom labels

```python
sales = pd.Series([120, 340, 90], index=["Mon", "Tue", "Wed"])
print(sales["Tue"])   # 340
```

From a dictionary, the keys become the labels:

```python
stock = pd.Series({"pens": 40, "books": 12})
print(stock["books"])  # 12
```

## Maths and statistics

Series work like NumPy arrays:

```python
print(sales * 2)
print(sales.sum(), sales.mean(), sales.max())
print(sales[sales > 100])   # filter
```

## Useful methods

```python
colours = pd.Series(["red", "blue", "red", "green", "red"])
print(colours.value_counts())
print(colours.unique())
```

```text
red      3
blue     1
green    1
Name: count, dtype: int64
['red' 'blue' 'green']
```
