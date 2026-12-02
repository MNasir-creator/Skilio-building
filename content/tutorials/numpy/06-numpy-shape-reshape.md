---
title: NumPy shape and reshape
summary: Understand shape, dimensions and axes, change shape with reshape and -1, flatten arrays, transpose them and add or remove dimensions.
chapter: Arrays
minutes: 11
quiz:
  - q: "An array has shape (3, 4). How many elements does it have?"
    kind: single
    options: ["7", "12", "34"]
    correct: [1]
    explain: "3 rows x 4 columns = 12 elements."
  - q: "What does -1 mean in `arr.reshape(2, -1)`?"
    kind: single
    options: ["Reverse the array", "Let NumPy work out that dimension", "Remove the last element"]
    correct: [1]
    explain: "NumPy calculates the missing size from the total number of elements."
  - q: "Can a 10-element array be reshaped to (3, 3)?"
    kind: single
    options: ["Yes, extra values are dropped", "No, the total number of elements must stay the same", "Yes, missing values become 0"]
    correct: [1]
    explain: "3 x 3 = 9, not 10, so reshape raises an error."
  - q: "In a 2D array, which direction does `axis=0` run?"
    kind: single
    options: ["Across each row (along the columns)", "Down the rows (along each column)"]
    correct: [1]
    explain: "axis 0 is the row index; summing along it adds down each column."
  - q: "What does `arr[:, np.newaxis]` do to a 1D array of 5 elements?"
    kind: single
    options: ["Nothing", "Turns it into a column of shape (5, 1)", "Turns it into shape (1, 5)"]
    correct: [1]
    explain: "newaxis inserts a dimension of size 1 at that position."
---
The **shape** of an array describes how its elements are arranged: a single row of numbers, a table of rows and columns, a stack of tables. The same 12 numbers can be a row of 12, a 3 × 4 table or a 2 × 2 × 3 block. Changing the shape without changing the data is one of the most common steps in NumPy work: preparing data for a model, turning a list of readings into a week-by-day table, or lining up arrays so they combine correctly.

## Shape, ndim and size

```python
import numpy as np

readings = np.arange(12)
print(readings.shape, readings.ndim, readings.size)
table = readings.reshape(3, 4)
print(table)
print(table.shape, table.ndim, table.size)
```

```text
(12,) 1 12
[[ 0  1  2  3]
 [ 4  5  6  7]
 [ 8  9 10 11]]
(3, 4) 2 12
```

- `shape` is a tuple with the length of each dimension: `(3, 4)` means 3 rows and 4 columns.
- `ndim` is the number of dimensions, the length of `shape`.
- `size` is the total number of elements, the product of the shape.

## Axes

Each dimension is called an **axis** and is numbered from 0. In a 2D table, **axis 0** runs down the rows and **axis 1** runs across the columns. Many functions take an `axis` argument that says which direction to work along:

```python
import numpy as np

sales = np.array([
    [10, 20, 30],
    [ 5, 15, 25],
])
print(sales.sum(axis=0))
print(sales.sum(axis=1))
print(sales.sum())
```

```text
[15 35 55]
[60 45]
105
```

A helpful way to remember: the axis you name is the one that **disappears**. Summing along axis 0 collapses the rows, leaving one total per column; summing along axis 1 collapses the columns, leaving one total per row.

## reshape

`reshape` gives the same data a new shape. The total number of elements must stay the same:

```python
import numpy as np

days = np.arange(1, 15)
print(days.reshape(2, 7))
print(days.reshape(7, 2))
try:
    days.reshape(3, 5)
except ValueError as error:
    print("ValueError:", error)
```

```text
[[ 1  2  3  4  5  6  7]
 [ 8  9 10 11 12 13 14]]
[[ 1  2]
 [ 3  4]
 [ 5  6]
 [ 7  8]
 [ 9 10]
 [11 12]
 [13 14]]
ValueError: cannot reshape array of size 14 into shape (3,5)
```

Fourteen days fit into 2 weeks of 7, or 7 pairs, but not a 3 × 5 grid of 15 cells.

### Letting NumPy work out one size: -1

Pass `-1` for one dimension and NumPy calculates it from the others. This is very common when you know the number of columns but not the number of rows:

```python
import numpy as np

hourly = np.arange(48)
by_day = hourly.reshape(-1, 24)
print(by_day.shape)
print(hourly.reshape(4, -1).shape)
print(hourly.reshape(-1).shape)
```

```text
(2, 24)
(4, 12)
(48,)
```

Two days of hourly readings become a 2 × 24 table, one row per day. Only one dimension can be `-1`.

### Order of the elements

`reshape` fills the new shape **row by row**: the last axis changes fastest. Seeing the numbers makes this clear:

```python
import numpy as np

arr = np.arange(6)
print(arr.reshape(2, 3))
print(arr.reshape(3, 2))
print(arr.reshape(2, 3, order="F"))
```

```text
[[0 1 2]
 [3 4 5]]
[[0 1]
 [2 3]
 [4 5]]
[[0 2 4]
 [1 3 5]]
```

`order="F"` (Fortran order) fills column by column instead. You rarely need it, but it explains surprising results when data was saved column-first by another program.

## A practical example: weekly patterns

Four weeks of daily visits arrive as one long array. Reshaping it into weeks makes weekly and weekday analysis easy:

```python
import numpy as np

visits = np.array([
    120, 132, 128, 140, 150, 210, 230,
    125, 130, 135, 145, 155, 220, 240,
    118, 128, 131, 139, 152, 205, 225,
    130, 138, 142, 150, 160, 230, 250,
])
weeks = visits.reshape(4, 7)
print("per week:", weeks.sum(axis=1))
print("avg per weekday:", weeks.mean(axis=0).round(1))
days = np.array(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])
print("busiest day:", days[weeks.mean(axis=0).argmax()])
```

```text
per week: [1110 1150 1098 1200]
avg per weekday: [123.2 132.  134.  143.5 154.2 216.2 236.2]
busiest day: Sun
```

## Flattening

To go back to one dimension, use `ravel` or `flatten`:

```python
import numpy as np

grid = np.array([[1, 2, 3], [4, 5, 6]])
flat = grid.ravel()
copy = grid.flatten()
print(flat, copy)
flat[0] = 99
print(grid[0, 0])
copy[1] = 77
print(grid[0, 1])
```

```text
[1 2 3 4 5 6] [1 2 3 4 5 6]
99
2
```

Both give the same values, but `ravel` returns a **view** when it can (changing it changes the original), while `flatten` always returns a **copy**. The views and copies page explains why this matters.

## Transposing: swapping axes

`.T` swaps rows and columns:

```python
import numpy as np

table = np.array([[1, 2, 3], [4, 5, 6]])
print(table.T)
print(table.shape, "->", table.T.shape)
cube = np.zeros((2, 3, 4))
print(cube.transpose(2, 0, 1).shape)
```

```text
[[1 4]
 [2 5]
 [3 6]]
(2, 3) -> (3, 2)
(4, 2, 3)
```

For more dimensions, `transpose` takes the new order of the axes. This is common with images, where one library expects (height, width, colour) and another (colour, height, width).

## Adding and removing dimensions

Some operations need a specific number of dimensions; for example, a model may expect a 2D table even for a single feature. `np.newaxis` (or `None`) inserts a dimension of size 1, and `np.expand_dims` does the same by axis number:

```python
import numpy as np

heights = np.array([150, 162, 175])
print(heights.shape)
print(heights[:, np.newaxis].shape)
print(heights[np.newaxis, :].shape)
print(np.expand_dims(heights, axis=1))
```

```text
(3,)
(3, 1)
(1, 3)
[[150]
 [162]
 [175]]
```

`(3, 1)` is a **column** (3 rows, 1 column) and `(1, 3)` is a **row**. The difference matters for broadcasting, covered on its own page.

`squeeze` removes dimensions of size 1:

```python
import numpy as np

result = np.array([[[42]], [[7]]])
print(result.shape, "->", result.squeeze().shape)
print(result.squeeze())
```

```text
(2, 1, 1) -> (2,)
[42  7]
```

## Quick reference

| Task | Code |
|---|---|
| See the shape | `a.shape`, `a.ndim`, `a.size` |
| New shape, same data | `a.reshape(rows, cols)`, with one `-1` allowed |
| Back to 1D | `a.ravel()` (view) or `a.flatten()` (copy) |
| Swap rows and columns | `a.T` |
| Reorder axes | `a.transpose(...)` |
| Add a dimension | `a[:, np.newaxis]`, `np.expand_dims(a, axis)` |
| Remove size-1 dimensions | `a.squeeze()` |

## Common mistakes

- **Reshaping to a size that does not match** the number of elements.
- **Mixing up axis 0 and axis 1.** Remember: the named axis disappears.
- **Expecting a 1D array to be a column.** Shape `(3,)` is neither a row nor a column; use `reshape(-1, 1)` for a column.
- **Assuming `ravel` copies.** Use `flatten` when you need an independent copy.

## Summary

- `shape`, `ndim` and `size` describe the arrangement of an array.
- Axes are numbered from 0; the axis you name in a calculation is the one that collapses.
- `reshape` changes the shape without changing the data; `-1` lets NumPy work out one size.
- `ravel` and `flatten` go back to 1D; `.T` and `transpose` swap axes.
- `np.newaxis` adds a dimension and `squeeze` removes size-1 dimensions.
