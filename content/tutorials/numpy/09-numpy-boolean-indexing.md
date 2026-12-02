---
title: Filtering with boolean masks
summary: Select elements by condition with boolean masks, combine conditions with &, | and ~, count and test with any and all, and change matching values.
chapter: Arrays
minutes: 10
quiz:
  - q: "What does `a[a > 10]` return?"
    kind: single
    options: ["True or False", "A 1D array of the elements greater than 10", "The positions of those elements"]
    correct: [1]
    explain: "The comparison makes a boolean mask; indexing with it keeps the True elements."
  - q: "How do you combine two conditions with AND?"
    kind: single
    options: ["(a > 1) and (a < 5)", "(a > 1) & (a < 5)", "a > 1 & a < 5"]
    correct: [1]
    explain: "Use & with parentheses around each condition. Python's and does not work element by element."
  - q: "How do you count the values above 50?"
    kind: single
    options: ["len(a > 50)", "(a > 50).sum()", "a.count(50)"]
    correct: [1]
    explain: "True counts as 1, so summing the mask counts matches."
  - q: "What does `a[a < 0] = 0` do?"
    kind: single
    options: ["Deletes negative values", "Sets every negative value to 0", "Raises an error"]
    correct: [1]
    explain: "Assigning through a mask changes the matching elements in place."
  - q: "What does `~mask` do?"
    kind: single
    options: ["Inverts the mask: True becomes False and vice versa", "Counts the mask", "Sorts the mask"]
    correct: [0]
    explain: "~ is element-wise NOT."
---
Slicing picks data by **position**. Most real questions are about **values** instead: which days were hotter than 30 degrees, which students scored below 50, which pixels are almost white? NumPy answers these with **boolean masks**: arrays of `True` and `False` made by comparing an array with a value. A mask can select, count or change exactly the elements that match, without a single loop. This is the same idea Pandas uses for filtering rows.

## Making a mask

Any comparison on an array gives a boolean array of the same shape:

```python
import numpy as np

temps = np.array([28, 31, 25, 33, 30, 35, 27])
hot = temps > 30
print(hot)
print(hot.dtype, hot.shape)
```

```text
[False  True False  True False  True False]
bool (7,)
```

Each element of `hot` says whether that day was over 30. All the usual comparisons work: `==`, `!=`, `<`, `<=`, `>`, `>=`.

## Selecting with a mask

Put the mask in square brackets to keep only the `True` positions:

```python
import numpy as np

temps = np.array([28, 31, 25, 33, 30, 35, 27])
print(temps[temps > 30])
print(temps[temps <= 27])
days = np.array(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])
print(days[temps > 30])
```

```text
[31 33 35]
[25 27]
['Tue' 'Thu' 'Sat']
```

The last line is a powerful pattern: a mask built from one array selects from **another** array of the same length. Here the temperatures choose which day names to show.

## Counting and testing

Because `True` counts as 1 and `False` as 0, summing a mask counts the matches and its mean gives the share:

```python
import numpy as np

scores = np.array([45, 78, 92, 61, 38, 85, 70, 55])
passed = scores >= 50
print("passed:", passed.sum(), "of", passed.size)
print("pass rate:", passed.mean())
print("anyone above 90?", (scores > 90).any())
print("everyone above 30?", (scores > 30).all())
```

```text
passed: 6 of 8
pass rate: 0.75
anyone above 90? True
everyone above 30? True
```

- `.sum()` counts the matches.
- `.mean()` is the fraction that match.
- `.any()` is `True` if at least one matches; `.all()` if every element matches.

## Combining conditions

Use `&` (and), `|` (or) and `~` (not). Each condition **must** be in parentheses, because `&` and `|` bind more tightly than comparisons:

```python
import numpy as np

ages = np.array([12, 17, 25, 34, 45, 61, 70])
print(ages[(ages >= 18) & (ages < 65)])
print(ages[(ages < 18) | (ages >= 65)])
adults = ages >= 18
print(ages[~adults])
```

```text
[25 34 45 61]
[12 17 70]
[12 17]
```

Python's `and`, `or` and `not` do **not** work on arrays, because they need a single `True` or `False`:

```python
import numpy as np

ages = np.array([12, 17, 25])
try:
    ages[(ages > 10) and (ages < 20)]
except ValueError as error:
    print("ValueError:", "ambiguous" in str(error))
```

```text
ValueError: True
```

The full message, "The truth value of an array with more than one element is ambiguous", is one of the most common NumPy errors. The fix is always `&`, `|` or `~`.

### Several allowed values: isin

To match any of a list of values, use `np.isin` instead of a long chain of `|`:

```python
import numpy as np

products = np.array(["pen", "book", "bag", "pen", "ruler", "book"])
mask = np.isin(products, ["pen", "ruler"])
print(mask)
print(products[mask])
print(products[~np.isin(products, ["pen"])])
```

```text
[ True False False  True  True False]
['pen' 'pen' 'ruler']
['book' 'bag' 'ruler' 'book']
```

## Masks on 2D arrays

On a 2D array, a mask of the same shape picks individual elements, and the result is flattened to 1D, because the selected elements no longer form a rectangle:

```python
import numpy as np

grid = np.array([[3, 8, 1], [9, 2, 7], [4, 6, 5]])
print(grid > 5)
print(grid[grid > 5])
```

```text
[[False  True False]
 [ True False  True]
 [False  True False]]
[8 9 7 6]
```

More often you want to select whole **rows** that meet a condition, like filtering a table. Build a 1D mask from one column and use it for the rows:

```python
import numpy as np

# columns: student id, maths, english
results = np.array([
    [1, 72, 65],
    [2, 45, 80],
    [3, 88, 91],
    [4, 39, 42],
])
strong_maths = results[:, 1] >= 70
print(results[strong_maths])
both_failed = (results[:, 1] < 50) & (results[:, 2] < 50)
print("failed both:", results[both_failed, 0])
```

```text
[[ 1 72 65]
 [ 3 88 91]]
failed both: [4]
```

`results[both_failed, 0]` combines a mask for the rows with a normal index for the column: the IDs of students who failed both subjects.

## Changing values with a mask

Assigning through a mask changes only the matching elements, in place. This is the standard way to clean data:

```python
import numpy as np

readings = np.array([12.1, -999.0, 13.4, 250.0, 12.8, -999.0])
readings[readings == -999.0] = np.nan
readings[readings > 100] = np.nan
print(readings)
print("valid mean:", np.nanmean(readings).round(2))

scores = np.array([95, 104, 88, -3])
scores[scores > 100] = 100
scores[scores < 0] = 0
print(scores)
```

```text
[12.1  nan 13.4  nan 12.8  nan]
valid mean: 12.77
[ 95 100  88   0]
```

The first example replaces the code `-999` and an impossible value with `NaN` (missing), then averages the rest; the missing values page covers `np.nanmean`. The second caps scores to the range 0 to 100, which `np.clip` can also do in one call.

## Finding positions: nonzero and argwhere

Sometimes you need **where** the matches are, not their values:

```python
import numpy as np

temps = np.array([28, 31, 25, 33, 30, 35, 27])
print(np.nonzero(temps > 30)[0])
print(np.flatnonzero(temps > 30))
grid = np.array([[0, 7], [9, 0]])
print(np.argwhere(grid > 0))
```

```text
[1 3 5]
[1 3 5]
[[0 1]
 [1 0]]
```

`np.argwhere` returns one row of coordinates per match, which is convenient for 2D data such as finding bright spots in an image.

## A worked example: sensor quality check

```python
import numpy as np

sensor = np.array([20.1, 20.4, 85.0, 20.9, -5.0, 21.3, 21.0, 21.6])
valid = (sensor > -10) & (sensor < 50) & (sensor != -5.0)
print("valid readings:", valid.sum(), "of", sensor.size)
print("bad at positions:", np.flatnonzero(~valid))
clean = sensor[valid]
print("average of valid:", clean.mean().round(2))
print("share above 21:", (clean > 21).mean().round(2))
```

```text
valid readings: 6 of 8
bad at positions: [2 4]
average of valid: 20.88
share above 21: 0.33
```

## Common mistakes

- **Using `and` / `or`** instead of `&` / `|`, which raises "truth value is ambiguous".
- **Forgetting parentheses**: `a > 1 & a < 5` is read as `a > (1 & a) < 5`.
- **Expecting a 2D mask to keep the shape**: the result is 1D. Filter rows with a 1D mask instead.
- **Comparing with `np.nan` using `==`**: it is never equal to anything. Use `np.isnan`.

## Summary

- A comparison makes a boolean mask; `a[mask]` keeps the `True` elements.
- A mask from one array can select from another array of the same length.
- `mask.sum()` counts, `mask.mean()` gives the share, `any()` and `all()` test.
- Combine conditions with `&`, `|` and `~`, each in parentheses; use `np.isin` for lists of values.
- `a[mask] = value` changes matching elements; `np.flatnonzero` and `np.argwhere` give positions.
