---
title: Creating NumPy arrays
summary: Make arrays from lists, filled with zeros, ones or any value, identity matrices, arrays shaped like others, and from Pandas or text.
chapter: Arrays
minutes: 9
quiz:
  - q: "Which function makes a 3x3 array of zeros?"
    kind: single
    options: ["np.zeros(3, 3)", "np.zeros((3, 3))", "np.zero([3, 3])"]
    correct: [1]
    explain: "The shape is passed as one tuple: np.zeros((3, 3))."
  - q: "What dtype does np.zeros use by default?"
    kind: single
    options: ["int64", "float64", "bool"]
    correct: [1]
    explain: "zeros, ones and empty create floats unless you pass dtype."
  - q: "What does `np.full((2, 2), 7)` create?"
    kind: single
    options: ["A 2x2 array filled with 7", "An array [2, 2, 7]", "A 7x7 array"]
    correct: [0]
    explain: "full fills a shape with one value."
  - q: "What does np.zeros_like(a) do?"
    kind: single
    options: ["Sets a to zero", "Creates a new array of zeros with the same shape and type as a", "Checks if a is zero"]
    correct: [1]
    explain: "The _like functions copy shape and dtype, not the values."
  - q: "What is np.eye(3)?"
    kind: single
    options: ["A 3x3 identity matrix (1s on the diagonal)", "Three random numbers", "An array of 3 ones"]
    correct: [0]
    explain: "eye builds identity matrices, used in linear algebra."
---
Before you can calculate with arrays, you need to create them. Real arrays come from many places: lists you type in, files you load, Pandas tables, or functions that build an array of a given shape filled with starting values. This page covers all the common ways, so you can pick the right one for each situation. The next page adds ranges and evenly spaced numbers.

## From lists with np.array

The most direct way is to pass a list. Nested lists give more dimensions:

```python
import numpy as np

one_d = np.array([3, 1, 4, 1, 5])
two_d = np.array([[1, 2, 3], [4, 5, 6]])
three_d = np.array([[[1, 2], [3, 4]], [[5, 6], [7, 8]]])
for arr in (one_d, two_d, three_d):
    print(arr.ndim, arr.shape)
print(three_d)
```

```text
1 (5,)
2 (2, 3)
3 (2, 2, 2)
[[[1 2]
  [3 4]]

 [[5 6]
  [7 8]]]
```

A 3D array is like a stack of tables: here 2 tables of 2 rows and 2 columns. Images and video frames are stored this way.

The nested lists must have matching lengths. Ragged rows cannot form a grid:

```python
import numpy as np

try:
    np.array([[1, 2, 3], [4, 5]])
except ValueError as error:
    print("ValueError:", str(error).split(".")[0])
```

```text
ValueError: setting an array element with a sequence
```

### Choosing the type

Pass `dtype` to control the element type instead of letting NumPy guess:

```python
import numpy as np

print(np.array([1, 2, 3], dtype=float))
print(np.array([1.7, 2.2, 3.9], dtype=int))
print(np.array([0, 1, 2], dtype=bool))
```

```text
[1. 2. 3.]
[1 2 3]
[False  True  True]
```

Converting floats to integers **cuts off** the decimals (1.7 becomes 1); it does not round. Data types have their own page.

## Arrays filled with one value

Often you know the shape you need and want to fill it in later, or start from a neutral value. The **shape** is given as a number for 1D or a tuple for more dimensions:

```python
import numpy as np

print(np.zeros(4))
print(np.ones((2, 3)))
print(np.full((2, 2), 7))
print(np.zeros((2, 3), dtype=int))
```

```text
[0. 0. 0. 0.]
[[1. 1. 1.]
 [1. 1. 1.]]
[[7 7]
 [7 7]]
[[0 0 0]
 [0 0 0]]
```

- `np.zeros` is the usual starting point for totals and counters.
- `np.ones` is useful as a starting weight or multiplier.
- `np.full` fills with any value, such as `-1` for "not set yet" or `np.nan` for missing.

These functions create **floats** by default; pass `dtype=int` for integers.

### A common pattern: fill in a loop

Creating the full array first and then filling it is much faster than growing it:

```python
import numpy as np

squares = np.zeros(6, dtype=int)
for i in range(6):
    squares[i] = i * i
print(squares)
```

```text
[ 0  1  4  9 16 25]
```

(For this particular case `np.arange(6) ** 2` does it in one step without a loop, which is better still.)

### np.empty

`np.empty(shape)` creates an array **without** setting the values, so it contains whatever was in memory. It is slightly faster than `zeros`, but only safe when you will overwrite every element. When in doubt, use `zeros`.

## Identity and diagonal matrices

Linear algebra often needs an **identity matrix**: 1s on the diagonal, 0s elsewhere. `np.eye` builds one; `np.diag` puts any values on the diagonal or reads the diagonal back:

```python
import numpy as np

print(np.eye(3))
print(np.diag([2, 5, 9]))
grid = np.array([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
print(np.diag(grid))
```

```text
[[1. 0. 0.]
 [0. 1. 0.]
 [0. 0. 1.]]
[[2 0 0]
 [0 5 0]
 [0 0 9]]
[1 5 9]
```

## Arrays shaped like others

The `_like` functions create a new array with the same **shape and dtype** as an existing one. They are handy for results that must line up with the input:

```python
import numpy as np

scores = np.array([[70, 85], [60, 90]])
bonus = np.zeros_like(scores)
bonus[scores >= 85] = 5
print(bonus)
print(np.ones_like(scores, dtype=float))
print(np.full_like(scores, -1))
```

```text
[[0 5]
 [0 5]]
[[1. 1.]
 [1. 1.]]
[[-1 -1]
 [-1 -1]]
```

Notice that `zeros_like` copied the shape and the integer type, but not the values.

## From Pandas

Every Pandas Series and DataFrame converts to an array with `to_numpy()`:

```python
import numpy as np
import pandas as pd

df = pd.DataFrame({"units": [10, 3, 5], "price": [1.5, 12.0, 4.0]})
prices = df["price"].to_numpy()
table = df.to_numpy()
print(prices, prices.dtype)
print(table)
print(table.dtype)
```

```text
[ 1.5 12.   4. ] float64
[[10.   1.5]
 [ 3.  12. ]
 [ 5.   4. ]]
float64
```

The whole table became `float64`, because an array needs one type for all columns. That is why Pandas, not NumPy, is the tool for tables with mixed column types.

## From text

Numbers often arrive as a line of text, for example from a form or a log. Split the text and convert:

```python
import numpy as np

line = "12.5, 13.1, 11.8, 14.0"
values = np.array(line.split(","), dtype=float)
print(values, values.mean().round(2))
```

```text
[12.5 13.1 11.8 14. ] 12.85
```

Reading whole files with `np.loadtxt` and `np.genfromtxt` is covered on the file input and output page.

## Copying an array

`np.array(existing)` and `existing.copy()` create an independent copy. Plain assignment does **not** copy; both names point to the same data:

```python
import numpy as np

original = np.array([1, 2, 3])
same = original
copy = original.copy()
original[0] = 99
print(same, copy)
```

```text
[99  2  3] [1 2 3]
```

Changing `original` changed `same` too, because they are the same array. The views and copies page explains this in detail.

## Quick reference

| Need | Function |
|---|---|
| From a list | `np.array(list)` |
| All zeros / ones | `np.zeros(shape)`, `np.ones(shape)` |
| One repeated value | `np.full(shape, value)` |
| Same shape as another | `np.zeros_like(a)`, `np.ones_like(a)`, `np.full_like(a, v)` |
| Identity / diagonal | `np.eye(n)`, `np.diag(values)` |
| Uninitialised (overwrite all) | `np.empty(shape)` |
| From Pandas | `series.to_numpy()`, `df.to_numpy()` |
| Ranges | `np.arange`, `np.linspace` (next page) |

## Common mistakes

- **Passing the shape as separate numbers**: `np.zeros(3, 3)` fails; write `np.zeros((3, 3))`.
- **Forgetting that `zeros` and `ones` give floats** when you need integers.
- **Ragged nested lists**, which cannot form a grid.
- **Assuming assignment copies**: use `.copy()`.
- **Using `np.empty`** and reading values before setting them.

## Summary

- `np.array` creates arrays from (nested) lists; `dtype` sets the type.
- `zeros`, `ones`, `full` and `empty` create arrays of a given shape.
- `eye` and `diag` create identity and diagonal matrices.
- The `_like` functions copy the shape and type of another array.
- `to_numpy()` converts Pandas data; `.copy()` makes an independent copy.
