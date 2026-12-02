---
title: NumPy aggregations
summary: sum, mean, min, max and statistics along rows or columns.
chapter: Computing
minutes: 7
quiz:
  - q: "For a 2-D array, which `axis` gives one result per column?"
    kind: single
    options: ["axis=0", "axis=1"]
    correct: [0]
    explain: "axis=0 works down the rows, producing one value per column."
  - q: "What does `np.argmax([3, 9, 4])` return?"
    kind: single
    options: ["9", "1", "2"]
    correct: [1]
    explain: "argmax returns the index of the largest value, which is position 1."
---
**Aggregations** reduce many values to one: a total, an average, a maximum.

```python
import numpy as np

sales = np.array([120, 340, 90, 410])
print(sales.sum())    # 960
print(sales.mean())   # 240.0
print(sales.min(), sales.max())  # 90 410
print(sales.std())    # standard deviation
```

## Position of the extreme values

```python
print(sales.argmax())  # 3  (index of the largest value)
print(sales.argmin())  # 2
```

## Along an axis

For a table, `axis` says which direction to collapse:

```python
m = np.array([[1, 2, 3],
              [4, 5, 6]])
print(m.sum())          # 21        (everything)
print(m.sum(axis=0))    # [5 7 9]   (one per column)
print(m.sum(axis=1))    # [ 6 15]   (one per row)
```

Tip: `axis=0` goes **down** the rows; `axis=1` goes **across** the columns.

## Counting with conditions

`True` counts as 1, so `sum()` of a mask counts matches:

```python
scores = np.array([45, 82, 67, 91])
print((scores >= 60).sum())   # 3 passed
print((scores >= 60).mean())  # 0.75 → 75% passed
```

## Cumulative totals

```python
print(np.cumsum([1, 2, 3, 4]))   # [ 1  3  6 10]
```
