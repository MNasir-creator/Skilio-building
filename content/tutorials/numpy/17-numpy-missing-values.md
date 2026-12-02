---
title: Missing values - nan and inf
summary: Represent missing data with nan, detect it with isnan and isfinite, summarise around it with nan functions, fill or remove it, and handle infinity and masked arrays.
chapter: Computing
minutes: 10
quiz:
  - q: "What is `np.nan == np.nan`?"
    kind: single
    options: ["True", "False"]
    correct: [1]
    explain: "nan is not equal to anything, not even itself. Use np.isnan."
  - q: "Which dtype can hold np.nan?"
    kind: single
    options: ["int64", "float64", "bool"]
    correct: [1]
    explain: "nan is a special float value; integer arrays cannot store it."
  - q: "How do you average an array while ignoring nan?"
    kind: single
    options: ["a.mean(skipna=True)", "np.nanmean(a)", "np.mean(a, nan=False)"]
    correct: [1]
    explain: "The nan-prefixed functions skip missing values."
  - q: "What does np.isfinite return False for?"
    kind: single
    options: ["Only nan", "nan, inf and -inf", "Negative numbers"]
    correct: [1]
    explain: "isfinite is True only for ordinary numbers."
  - q: "How do you keep only the non-missing values?"
    kind: single
    options: ["a[~np.isnan(a)]", "a[a != np.nan]", "a.dropna()"]
    correct: [0]
    explain: "Invert the isnan mask; comparing with nan never works."
---
Real measurements have gaps: a sensor that dropped out, a survey question left blank, a price that was never recorded. NumPy represents a missing number with **nan** ("not a number"), a special floating-point value. It also has **inf** for infinity, which appears after dividing by zero or when numbers overflow. Both behave in unusual ways in comparisons and calculations, so you need to know how to find them, summarise around them, and replace or remove them. Pandas builds its missing-data handling on top of these ideas.

## nan is a float

`np.nan` is a value of type float, so it can only live in **float** arrays:

```python
import numpy as np

readings = np.array([12.5, np.nan, 13.1, 14.0])
print(readings, readings.dtype)
print(np.array([1, np.nan]).dtype)
counts = np.array([1, 2, 3])
try:
    counts[0] = np.nan
except ValueError as error:
    print("ValueError:", error)
```

```text
[12.5  nan 13.1 14. ] float64
float64
ValueError: cannot convert float NaN to integer
```

An integer array cannot store `nan`. If whole numbers might be missing, use a float array (or Pandas' nullable `Int64` type).

## nan never equals anything

`nan` is not equal to anything, **including itself**. Every comparison with `nan` is `False` except `!=`:

```python
import numpy as np

print(np.nan == np.nan)
print(np.nan > 1, np.nan < 1)
readings = np.array([12.5, np.nan, 13.1])
print(readings == np.nan)
print(np.isnan(readings))
```

```text
False
False False
[False False False]
[False  True False]
```

So `a == np.nan` never finds missing values. Always use `np.isnan`.

## Detecting nan and inf

```python
import numpy as np

values = np.array([1.0, np.nan, np.inf, -np.inf, 5.0])
print("isnan:   ", np.isnan(values))
print("isinf:   ", np.isinf(values))
print("isfinite:", np.isfinite(values))
print("missing count:", np.isnan(values).sum())
print("any missing?", np.isnan(values).any())
```

```text
isnan:    [False  True False False False]
isinf:    [False False  True  True False]
isfinite: [ True False False False  True]
missing count: 1
any missing? True
```

`np.isfinite` is the most useful check before calculations: it is `True` only for ordinary numbers, rejecting `nan`, `inf` and `-inf` at once.

## How nan spreads

Any arithmetic with `nan` gives `nan`, so one missing value can spread through a calculation:

```python
import numpy as np

prices = np.array([10.0, np.nan, 30.0])
units = np.array([2, 5, 1])
print(prices * units)
print((prices * units).sum())
print(prices.mean(), prices.max())
```

```text
[20. nan 30.]
nan
nan nan
```

This is deliberate: it is better to get `nan` than a total that silently ignores missing data. But it means you must decide what to do about missing values.

## Summarising around missing values

The `nan` functions ignore missing values:

```python
import numpy as np

readings = np.array([12.5, np.nan, 13.1, 14.0, np.nan, 12.8])
print(np.nanmean(readings).round(3))
print(np.nansum(readings).round(2), np.nanmin(readings), np.nanmax(readings))
print(np.nanmedian(readings), np.nanstd(readings).round(3))
print("valid:", np.count_nonzero(~np.isnan(readings)), "of", readings.size)
```

```text
13.1
52.4 12.5 14.0
12.95 0.561
valid: 4 of 6
```

Always report how many values were valid alongside a `nan`-ignoring average; an average of 2 readings out of 100 is not trustworthy.

They also work along an axis:

```python
import numpy as np

# rows: students, columns: 3 tests (nan = absent)
scores = np.array([
    [72.0, np.nan, 90.0],
    [60.0, 75.0, 80.0],
    [np.nan, np.nan, 85.0],
])
print(np.nanmean(scores, axis=1).round(1))
print(np.nanmean(scores, axis=0).round(1))
print(np.isnan(scores).sum(axis=0))
```

```text
[81.  71.7 85. ]
[66. 75. 85.]
[1 2 0]
```

The last line counts the absences per test.

## Removing missing values

For 1D data, keep the valid values with a mask:

```python
import numpy as np

readings = np.array([12.5, np.nan, 13.1, np.inf, 12.8])
clean = readings[np.isfinite(readings)]
print(clean)
```

```text
[12.5 13.1 12.8]
```

For tables, drop **rows** that contain any missing value:

```python
import numpy as np

table = np.array([
    [1.0, 2.0, 3.0],
    [4.0, np.nan, 6.0],
    [7.0, 8.0, 9.0],
])
complete_rows = ~np.isnan(table).any(axis=1)
print(complete_rows)
print(table[complete_rows])
```

```text
[ True False  True]
[[1. 2. 3.]
 [7. 8. 9.]]
```

Dropping is simple but throws away the other values in those rows, so check how much data you lose.

## Filling missing values

Replace `nan` with a chosen value using `np.where`, `np.nan_to_num` or a mask:

```python
import numpy as np

readings = np.array([12.5, np.nan, 13.1, np.nan, 12.8])
print(np.where(np.isnan(readings), 0.0, readings))
print(np.nan_to_num(readings, nan=-1.0))
filled = readings.copy()
filled[np.isnan(filled)] = np.nanmean(readings)
print(filled.round(2))
```

```text
[12.5  0.  13.1  0.  12.8]
[12.5 -1.  13.1 -1.  12.8]
[12.5 12.8 13.1 12.8 12.8]
```

Filling with the mean keeps the average unchanged but makes the data look less varied than it really is. Choose the fill value by meaning: 0 for "nothing sold", the mean or median for measurements, or leave the gap when in doubt.

### Filling column by column

For tables, fill each column with its own mean using broadcasting:

```python
import numpy as np

table = np.array([
    [1.0, 20.0],
    [np.nan, 22.0],
    [3.0, np.nan],
])
col_means = np.nanmean(table, axis=0)
filled = np.where(np.isnan(table), col_means, table)
print(col_means)
print(filled)
```

```text
[ 2. 21.]
[[ 1. 20.]
 [ 2. 22.]
 [ 3. 21.]]
```

### Filling gaps in a series: interpolation

For values over time, a straight line between neighbours is often the best guess. `np.interp` does linear interpolation:

```python
import numpy as np

temps = np.array([20.0, 21.0, np.nan, np.nan, 24.0, 23.0])
positions = np.arange(len(temps))
known = ~np.isnan(temps)
filled = temps.copy()
filled[~known] = np.interp(positions[~known], positions[known], temps[known])
print(filled)
```

```text
[20. 21. 22. 23. 24. 23.]
```

The two gaps between 21 and 24 become 22 and 23.

## Infinity

`inf` appears after dividing by zero or overflowing a float. It behaves like a very large number in comparisons, and in some calculations it produces `nan`:

```python
import numpy as np

with np.errstate(divide="ignore", invalid="ignore"):
    ratios = np.array([10.0, 5.0, 0.0]) / np.array([2.0, 0.0, 0.0])
print(ratios)
print(np.inf > 1e308, np.inf - np.inf)
safe = np.where(np.isfinite(ratios), ratios, np.nan)
print(safe, np.nanmean(safe))
```

```text
[ 5. inf nan]
True nan
[ 5. nan nan] 5.0
```

A common step is to turn `inf` into `nan`, so the `nan` functions can skip both.

## Masked arrays

NumPy also offers **masked arrays** (`np.ma`), which attach a separate "hide this value" mask to any array, including integers:

```python
import numpy as np

counts = np.array([5, -1, 7, -1, 3])
masked = np.ma.masked_equal(counts, -1)
print(masked)
print(masked.mean(), masked.sum(), masked.count())
print(masked.filled(0))
```

```text
[5 -- 7 -- 3]
5.0 15 3
[5 0 7 0 3]
```

Here `-1` was the code for "not recorded". Masked arrays skip hidden values in every calculation automatically. They are handy for integer data and for data that uses a sentinel code, though most people use `nan` or Pandas instead.

## Common mistakes

- **Testing with `== np.nan`**, which is always `False`. Use `np.isnan`.
- **Putting `nan` in an integer array**: convert to float first.
- **Averaging with `mean`** and getting `nan`: use `np.nanmean`, and report the valid count.
- **Filling every gap with 0** when 0 is a real, different value.
- **Forgetting `inf`**: check with `np.isfinite`, not only `np.isnan`.

## Summary

- `np.nan` marks missing floats; `np.inf` is infinity. Neither works with `==`.
- Detect them with `np.isnan`, `np.isinf` and `np.isfinite`.
- `nan` spreads through arithmetic; `np.nanmean`, `np.nansum` and friends skip it.
- Remove with masks (`a[np.isfinite(a)]`, rows with `.any(axis=1)`), or fill with `np.where`, `np.nan_to_num` or interpolation.
- Masked arrays (`np.ma`) hide values in any dtype, including integers.
