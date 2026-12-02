---
title: Joining and splitting arrays
summary: Combine arrays with concatenate, stack, vstack, hstack and column_stack, split them into pieces, and insert or delete elements.
chapter: Arrays
minutes: 10
quiz:
  - q: "What is the difference between concatenate and stack?"
    kind: single
    options: ["None", "concatenate joins along an existing axis; stack creates a new axis", "stack only works on 1D arrays"]
    correct: [1]
    explain: "Stacking three (4,) arrays gives (3, 4); concatenating them gives (12,)."
  - q: "What does `np.vstack([a, b])` do with two 1D arrays of length 3?"
    kind: single
    options: ["Makes one array of 6", "Puts them as two rows: shape (2, 3)", "Puts them as two columns: shape (3, 2)"]
    correct: [1]
    explain: "vstack stacks vertically, as rows."
  - q: "Which function turns several 1D arrays into the columns of a table?"
    kind: single
    options: ["np.column_stack", "np.split", "np.ravel"]
    correct: [0]
    explain: "column_stack puts each 1D array in as a column."
  - q: "What does `np.split(np.arange(9), 3)` return?"
    kind: single
    options: ["One array of 3", "A list of three arrays of 3 elements", "An error"]
    correct: [1]
    explain: "split divides the array into equal parts and returns a list."
---
Data often arrives in pieces that you need to combine: readings from several sensors, results from several months, features computed one by one. And sometimes you need the opposite: split a dataset into training and test parts, or a long signal into chunks. NumPy has a family of functions for joining and splitting. They differ mainly in **which axis** they work along and whether they create a new one.

## concatenate: join along an existing axis

`np.concatenate` takes a **list** of arrays and joins them end to end:

```python
import numpy as np

jan = np.array([120, 135, 128])
feb = np.array([140, 150])
print(np.concatenate([jan, feb]))
```

```text
[120 135 128 140 150]
```

For 2D arrays, `axis` decides the direction. `axis=0` (the default) adds rows; `axis=1` adds columns:

```python
import numpy as np

week1 = np.array([[1, 2, 3], [4, 5, 6]])
week2 = np.array([[7, 8, 9]])
print(np.concatenate([week1, week2], axis=0))
extra = np.array([[10], [20]])
print(np.concatenate([week1, extra], axis=1))
```

```text
[[1 2 3]
 [4 5 6]
 [7 8 9]]
[[ 1  2  3 10]
 [ 4  5  6 20]]
```

The sizes must match on every axis **except** the one you join along: to add rows, the number of columns must agree; to add columns, the number of rows must agree:

```python
import numpy as np

a = np.zeros((2, 3))
b = np.zeros((2, 2))
try:
    np.concatenate([a, b], axis=0)
except ValueError as error:
    print("ValueError:", str(error).split(",")[0])
print(np.concatenate([a, b], axis=1).shape)
```

```text
ValueError: all the input array dimensions except for the concatenation axis must match exactly
(2, 5)
```

## stack: create a new axis

`np.stack` puts arrays of the **same shape** on top of each other along a **new** axis. Three 1D arrays of 4 values become a 3 × 4 table:

```python
import numpy as np

mon = np.array([12, 15, 11, 14])
tue = np.array([13, 16, 12, 15])
wed = np.array([11, 14, 10, 13])
by_day = np.stack([mon, tue, wed])
print(by_day)
print(by_day.shape)
by_sensor = np.stack([mon, tue, wed], axis=1)
print(by_sensor.shape)
```

```text
[[12 15 11 14]
 [13 16 12 15]
 [11 14 10 13]]
(3, 4)
(4, 3)
```

With `axis=0` each input becomes a row; with `axis=1` each becomes a column. Compare this with concatenate, which would make one long array of 12.

## vstack, hstack and column_stack

These shortcuts read more naturally for the most common cases:

```python
import numpy as np

a = np.array([1, 2, 3])
b = np.array([4, 5, 6])
print(np.vstack([a, b]))
print(np.hstack([a, b]))
print(np.column_stack([a, b]))
```

```text
[[1 2 3]
 [4 5 6]]
[1 2 3 4 5 6]
[[1 4]
 [2 5]
 [3 6]]
```

| Function | 1D inputs become | 2D inputs |
|---|---|---|
| `vstack` | rows of a table | adds rows (like `concatenate` axis 0) |
| `hstack` | one long 1D array | adds columns (like `concatenate` axis 1) |
| `column_stack` | columns of a table | adds columns |

`column_stack` is the natural way to build a feature table from separate measurements:

```python
import numpy as np

height = np.array([150, 162, 175, 181])
weight = np.array([50, 58, 72, 80])
age = np.array([14, 16, 25, 31])
features = np.column_stack([height, weight, age])
print(features)
print(features.shape)
```

```text
[[150  50  14]
 [162  58  16]
 [175  72  25]
 [181  80  31]]
(4, 3)
```

Each row is now one person and each column one measurement: the layout that machine-learning libraries expect.

## Splitting arrays

`np.split` divides an array into pieces and returns a **list**. Give either a number of equal parts or the positions to cut at:

```python
import numpy as np

data = np.arange(10, 100, 10)
print(data)
print(np.split(data, 3))
print(np.split(data, [2, 5]))
```

```text
[10 20 30 40 50 60 70 80 90]
[array([10, 20, 30]), array([40, 50, 60]), array([70, 80, 90])]
[array([10, 20]), array([30, 40, 50]), array([60, 70, 80, 90])]
```

`[2, 5]` cuts before index 2 and before index 5, giving three pieces. An equal split must divide evenly; `np.array_split` allows unequal parts:

```python
import numpy as np

data = np.arange(10)
try:
    np.split(data, 3)
except ValueError as error:
    print("ValueError:", error)
for part in np.array_split(data, 3):
    print(part)
```

```text
ValueError: array split does not result in an equal division
[0 1 2 3]
[4 5 6]
[7 8 9]
```

### Splitting tables

`vsplit` and `hsplit` split 2D arrays into groups of rows or columns:

```python
import numpy as np

table = np.arange(12).reshape(4, 3)
top, bottom = np.vsplit(table, 2)
print(top)
print(bottom)
features, target = np.hsplit(table, [2])
print(features.shape, target.ravel())
```

```text
[[0 1 2]
 [3 4 5]]
[[ 6  7  8]
 [ 9 10 11]]
(4, 2) [ 2  5  8 11]
```

The last split separates the first two columns (the inputs) from the last column (the value to predict), a very common step before training a model.

### A train and test split

Here is the classic use of splitting: shuffle the rows, then keep 80% for training and 20% for testing:

```python
import numpy as np

rng = np.random.default_rng(seed=1)
data = np.arange(20).reshape(10, 2)
shuffled = rng.permutation(data)
cut = int(len(shuffled) * 0.8)
train, test = shuffled[:cut], shuffled[cut:]
print(train.shape, test.shape)
print(test)
```

```text
(8, 2) (2, 2)
[[12 13]
 [ 6  7]]
```

The random numbers page explains `default_rng` and seeds.

## Inserting, deleting and appending

`np.insert`, `np.delete` and `np.append` exist for small edits. Like every array function that changes size, they return a **new** array:

```python
import numpy as np

scores = np.array([70, 85, 90])
print(np.insert(scores, 1, 60))
print(np.delete(scores, 0))
print(np.append(scores, [95, 100]))
table = np.array([[1, 2], [3, 4]])
print(np.delete(table, 0, axis=1))
print(scores)
```

```text
[70 60 85 90]
[85 90]
[ 70  85  90  95 100]
[[2]
 [4]]
[70 85 90]
```

They are fine for a handful of edits but slow inside loops, because each call copies the whole array. To delete many elements, filter with a boolean mask instead (boolean indexing page).

## Common mistakes

- **Passing arrays without a list**: `np.concatenate(a, b)` treats `b` as the axis. Write `np.concatenate([a, b])`.
- **Using `concatenate` when you want a new axis**, or `stack` when you want one long array.
- **Mismatched sizes** on the axes you are not joining along.
- **`np.split` with parts that do not divide evenly**: use `np.array_split`.
- **Building an array with `np.append` in a loop**: collect in a list, then stack once.

## Summary

- `np.concatenate([a, b], axis=...)` joins along an existing axis.
- `np.stack` joins same-shaped arrays along a new axis.
- `vstack` adds rows, `hstack` joins side by side, `column_stack` turns 1D arrays into columns.
- `split`, `array_split`, `vsplit` and `hsplit` cut arrays into a list of pieces.
- `insert`, `delete` and `append` return new arrays; avoid them in loops.
