---
title: NumPy aggregations
summary: Summarise arrays with sum, mean, min, max, std and friends, along an axis or for the whole array, find positions with argmin and argmax, and compute running totals.
chapter: Computing
minutes: 10
quiz:
  - q: "For a 2D array, what does `a.sum(axis=0)` return?"
    kind: single
    options: ["The total of everything", "The sum of each column", "The sum of each row"]
    correct: [1]
    explain: "axis=0 collapses the rows, leaving one total per column."
  - q: "What does argmax return?"
    kind: single
    options: ["The largest value", "The position of the largest value", "The number of maximum values"]
    correct: [1]
    explain: "argmax gives the index; max gives the value."
  - q: "What does `np.cumsum([1, 2, 3, 4])` give?"
    kind: single
    options: ["10", "[1 3 6 10]", "[1 2 3 4]"]
    correct: [1]
    explain: "A running total: each value adds all values up to that point."
  - q: "What is the default ddof of `np.std`, and what does it mean?"
    kind: single
    options: ["0: population standard deviation", "1: sample standard deviation"]
    correct: [0]
    explain: "NumPy uses ddof=0. Pandas uses ddof=1, so their results differ slightly; pass ddof=1 for a sample."
  - q: "What happens to `np.sum` when the array contains nan?"
    kind: single
    options: ["nan is skipped", "The result is nan", "An error"]
    correct: [1]
    explain: "One nan makes the result nan; use np.nansum to skip missing values."
---
An **aggregation** reduces many numbers to a few: the total sales, the average score, the highest temperature, the most common position of a peak. NumPy's aggregation functions are fast, work on whole arrays or along any axis, and are the building blocks behind Pandas' `groupby` and `describe`. This page covers the common ones, how the `axis` argument works with them, how to find *where* the extremes are, and running (cumulative) calculations.

## Whole-array summaries

Each aggregation is available both as a function (`np.sum(a)`) and as a method (`a.sum()`):

```python
import numpy as np

scores = np.array([72, 85, 90, 64, 78, 95, 58])
print("sum:", scores.sum())
print("mean:", scores.mean().round(2))
print("median:", np.median(scores))
print("min, max:", scores.min(), scores.max())
print("range:", np.ptp(scores))
print("std:", scores.std().round(2))
print("variance:", scores.var().round(2))
```

```text
sum: 542
mean: 77.43
median: 78.0
min, max: 58 95
range: 37
std: 12.6
variance: 158.82
```

| Function | Meaning |
|---|---|
| `sum`, `prod` | total, product |
| `mean`, `median` | average, middle value |
| `min`, `max`, `np.ptp` | smallest, largest, range (max minus min) |
| `std`, `var` | spread around the mean |
| `np.percentile`, `np.quantile` | values below which a share of data lies |
| `any`, `all` | for boolean arrays |

`np.median` and `np.percentile` are functions only; there is no `a.median()` method.

## Along an axis

For 2D data, `axis` decides the direction. Remember the rule from the shape page: **the axis you name disappears**:

```python
import numpy as np

# rows: 3 students, columns: 4 tests
scores = np.array([
    [72, 85, 90, 64],
    [60, 75, 80, 95],
    [88, 92, 79, 84],
])
print("per test (axis=0):", scores.mean(axis=0).round(1))
print("per student (axis=1):", scores.mean(axis=1).round(1))
print("best per test:", scores.max(axis=0))
print("overall:", scores.mean().round(2))
```

```text
per test (axis=0): [73.3 84.  83.  81. ]
per student (axis=1): [77.8 77.5 85.8]
best per test: [88 92 90 95]
overall: 80.33
```

`axis=0` collapses the students, giving one average per test; `axis=1` collapses the tests, giving one average per student. With no axis, everything is summarised into one number.

For 3D data, you can name several axes at once:

```python
import numpy as np

# 2 classes x 3 students x 4 tests
data = np.arange(24).reshape(2, 3, 4)
print(data.sum(axis=(1, 2)))
print(data.mean(axis=(0, 1)))
```

```text
[ 66 210]
[10. 11. 12. 13.]
```

The first gives a total per class; the second an average per test across all classes and students.

## Where is the minimum or maximum?

`argmin` and `argmax` return the **position** of the smallest or largest value, which is often more useful than the value itself:

```python
import numpy as np

days = np.array(["Mon", "Tue", "Wed", "Thu", "Fri"])
visits = np.array([120, 145, 98, 160, 150])
print("best day:", days[visits.argmax()], visits.max())
print("worst day:", days[visits.argmin()], visits.min())

scores = np.array([[72, 85, 90], [95, 75, 80]])
print("best test per student:", scores.argmax(axis=1))
row, col = np.unravel_index(scores.argmax(), scores.shape)
print("flat position:", scores.argmax(), "-> row", row, "column", col)
```

```text
best day: Thu 160
worst day: Wed 98
best test per student: [2 0]
flat position: 3 -> row 1 column 0
```

Without an axis, `argmax` returns a position in the **flattened** array; `np.unravel_index` turns it back into (row, column). If several elements share the maximum, the first one wins.

## Standard deviation: population or sample

The standard deviation measures how spread out the values are. NumPy calculates the **population** version by default (`ddof=0`, dividing by n). When your data is a **sample** of a bigger group, statisticians divide by n − 1 instead (`ddof=1`). Pandas uses `ddof=1` by default, which is why the two libraries can disagree:

```python
import numpy as np
import pandas as pd

heights = np.array([150, 162, 175, 181])
print(heights.std().round(3))
print(heights.std(ddof=1).round(3))
print(round(pd.Series(heights).std(), 3))
```

```text
11.979
13.832
13.832
```

## Missing values: the nan functions

A single `nan` makes most aggregations return `nan`. The `nan`-prefixed versions skip missing values:

```python
import numpy as np

readings = np.array([12.0, np.nan, 14.0, 13.0])
print(readings.sum(), readings.mean())
print(np.nansum(readings), np.nanmean(readings))
print(np.nanmax(readings), np.nanstd(readings).round(3))
```

```text
nan nan
39.0 13.0
14.0 0.816
```

The missing values page covers `nan` in detail.

## Running totals: cumulative functions

Cumulative functions keep every intermediate result instead of reducing to one number:

```python
import numpy as np

daily_sales = np.array([120, 80, 150, 90, 200])
print(np.cumsum(daily_sales))
print(np.cumprod(np.array([1.1, 1.05, 0.9, 1.2])).round(4))
print(np.maximum.accumulate(np.array([3, 5, 4, 8, 6, 9])))
```

```text
[120 200 350 440 640]
[1.1    1.155  1.0395 1.2474]
[3 5 5 8 8 9]
```

- `cumsum` gives a running total: sales so far this week.
- `cumprod` compounds growth rates: an investment growing 10%, then 5%, then losing 10%, then gaining 20%.
- `np.maximum.accumulate` gives the running maximum, the "best so far", used for records and drawdowns.

`np.diff` does the opposite of `cumsum`: the change from each value to the next:

```python
import numpy as np

total_users = np.array([100, 130, 175, 190, 260])
print(np.diff(total_users))
print((np.diff(total_users) / total_users[:-1] * 100).round(1))
```

```text
[30 45 15 70]
[30.  34.6  8.6 36.8]
```

The second line is the percentage growth from one period to the next.

## Counting values

```python
import numpy as np

ratings = np.array([5, 3, 4, 5, 2, 5, 4, 1, 5, 4])
values, counts = np.unique(ratings, return_counts=True)
print(values, counts)
print("most common:", values[counts.argmax()])
print(np.bincount(ratings))
print("4 or more:", np.count_nonzero(ratings >= 4))
```

```text
[1 2 3 4 5] [1 1 1 3 4]
most common: 5
[0 1 1 1 3 4]
4 or more: 7
```

`np.unique` with `return_counts=True` gives a frequency table. `np.bincount` counts non-negative integers by value (index 0 counts zeros, index 1 counts ones and so on).

## A worked example: monthly report

```python
import numpy as np

# 4 weeks x 7 days of sales
sales = np.array([
    [120, 132, 128, 140, 150, 210, 230],
    [125, 130, 135, 145, 155, 220, 240],
    [118, 128, 131, 139, 152, 205, 225],
    [130, 138, 142, 150, 160, 230, 250],
])
days = np.array(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])
weekly = sales.sum(axis=1)
print("weekly totals:", weekly)
print("best week:", weekly.argmax() + 1)
print("average by day:", dict(zip(days.tolist(), sales.mean(axis=0).round(1).tolist())))
print("weekend share:", (sales[:, 5:].sum() / sales.sum()).round(3))
print("running total:", np.cumsum(weekly))
```

```text
weekly totals: [1110 1150 1098 1200]
best week: 4
average by day: {'Mon': 123.2, 'Tue': 132.0, 'Wed': 134.0, 'Thu': 143.5, 'Fri': 154.2, 'Sat': 216.2, 'Sun': 236.2}
weekend share: 0.397
running total: [1110 2260 3358 4558]
```

## Common mistakes

- **Mixing up axis 0 and axis 1.** The named axis is the one that collapses.
- **Confusing `max` and `argmax`**: the value versus its position.
- **Comparing NumPy and Pandas standard deviations** without noticing `ddof`.
- **Getting `nan` results** from one missing value: use `np.nansum`, `np.nanmean` and friends.
- **Looking for `a.median()`**: use `np.median(a)`.

## Summary

- `sum`, `mean`, `median`, `min`, `max`, `std` and `var` summarise arrays; `axis` summarises along one direction.
- `argmin` and `argmax` return positions; `np.unravel_index` converts flat positions.
- `std` uses `ddof=0` by default; pass `ddof=1` for sample statistics.
- `nan` functions skip missing values.
- `cumsum`, `cumprod` and `maximum.accumulate` give running results; `np.diff` gives changes; `np.unique` counts values.
