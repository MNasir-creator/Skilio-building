---
title: NumPy indexing and slicing
summary: Read and change single elements, rows, columns and blocks in 1D, 2D and 3D arrays with indexes, negative indexes, slices and steps.
chapter: Arrays
minutes: 11
quiz:
  - q: "How do you get the second column of a 2D array `a`?"
    kind: single
    options: ["a[1]", "a[:, 1]", "a[1, :]"]
    correct: [1]
    explain: ": means all rows; 1 picks column 1."
  - q: "What does `a[-1]` give for a 1D array?"
    kind: single
    options: ["The first element", "The last element", "An error"]
    correct: [1]
    explain: "Negative indexes count from the end."
  - q: "What does `a[::2]` select?"
    kind: single
    options: ["The first two elements", "Every second element", "The last two elements"]
    correct: [1]
    explain: "start:stop:step with a step of 2 picks every other element."
  - q: "What is the shape of `m[1:3, 0:2]` when m has shape (4, 4)?"
    kind: single
    options: ["(2, 2)", "(3, 2)", "(1, 3)"]
    correct: [0]
    explain: "Rows 1 and 2, columns 0 and 1."
  - q: "What does `a[1:4] = 0` do?"
    kind: single
    options: ["Raises an error", "Sets elements 1, 2 and 3 to 0", "Deletes three elements"]
    correct: [1]
    explain: "Assigning to a slice changes all those elements at once."
---
Once data is in an array, you need ways to get at parts of it: the value for one day, a whole row of measurements, one column of a table, or a rectangular block of an image. **Indexing** picks single elements and **slicing** picks ranges. The rules start out exactly like Python lists and then extend naturally to more dimensions, with one index per axis separated by commas.

## 1D arrays: like lists

Indexes start at 0, and negative indexes count from the end:

```python
import numpy as np

temps = np.array([21, 23, 19, 25, 22, 24, 20])
print(temps[0], temps[3], temps[-1], temps[-2])
```

```text
21 25 20 24
```

A **slice** `start:stop` takes elements from `start` up to, but not including, `stop`. Either end can be left out:

```python
import numpy as np

temps = np.array([21, 23, 19, 25, 22, 24, 20])
print(temps[1:4])
print(temps[:3])
print(temps[4:])
print(temps[-3:])
```

```text
[23 19 25]
[21 23 19]
[22 24 20]
[22 24 20]
```

### Steps

A third number sets the **step**: `start:stop:step`:

```python
import numpy as np

temps = np.array([21, 23, 19, 25, 22, 24, 20])
print(temps[::2])
print(temps[1::2])
print(temps[::-1])
print(temps[5:1:-1])
```

```text
[21 19 22 20]
[23 25 24]
[20 24 22 25 19 23 21]
[24 22 25 19]
```

`::2` takes every second element, starting at 0; `1::2` starts at 1. A step of `-1` walks backwards, so `[::-1]` reverses the array.

## 2D arrays: one index per axis

For a table, give the row and the column separated by a comma: `a[row, column]`:

```python
import numpy as np

scores = np.array([
    [70, 85, 90, 65],
    [60, 75, 80, 95],
    [88, 92, 79, 84],
])
print(scores[0, 1])
print(scores[2, -1])
print(scores[1])
print(scores[:, 2])
```

```text
85
84
[60 75 80 95]
[90 80 79]
```

- `scores[0, 1]` is row 0, column 1.
- `scores[1]` (or `scores[1, :]`) is the whole of row 1.
- `scores[:, 2]` is the whole of column 2: `:` means "every row".

You may see `scores[0][1]` in older code. It works, but it first builds row 0 and then indexes it, so `scores[0, 1]` is faster and clearer.

### Blocks with slices on both axes

Slices on both axes select a rectangular block:

```python
import numpy as np

grid = np.arange(1, 26).reshape(5, 5)
print(grid)
print(grid[1:3, 2:5])
print(grid[:2, :2])
print(grid[::2, ::2])
print(grid[:, -1])
```

```text
[[ 1  2  3  4  5]
 [ 6  7  8  9 10]
 [11 12 13 14 15]
 [16 17 18 19 20]
 [21 22 23 24 25]]
[[ 8  9 10]
 [13 14 15]]
[[1 2]
 [6 7]]
[[ 1  3  5]
 [11 13 15]
 [21 23 25]]
[ 5 10 15 20 25]
```

`grid[::2, ::2]` takes every second row and every second column, a quick way to shrink an image to a quarter of its size.

### Keeping dimensions

Picking a single row with an integer drops that dimension; picking it with a slice keeps it:

```python
import numpy as np

grid = np.arange(12).reshape(3, 4)
print(grid[1].shape)
print(grid[1:2].shape)
print(grid[:, 0].shape, grid[:, :1].shape)
```

```text
(4,)
(1, 4)
(3,) (3, 1)
```

`grid[:, 0]` is a plain 1D array of 3 values, while `grid[:, :1]` is a 3 × 1 column. Which one you need depends on what comes next, for example broadcasting.

## 3D arrays

The same idea extends to any number of dimensions. A colour image is often stored as (height, width, colour channel):

```python
import numpy as np

image = np.arange(2 * 3 * 3).reshape(2, 3, 3)
print(image.shape)
print(image[0])
print(image[0, 1])
print(image[0, 1, 2])
print(image[:, :, 0])
```

```text
(2, 3, 3)
[[0 1 2]
 [3 4 5]
 [6 7 8]]
[3 4 5]
5
[[ 0  3  6]
 [ 9 12 15]]
```

- `image[0]` is the first row of pixels.
- `image[0, 1]` is the pixel at row 0, column 1: its three colour values.
- `image[:, :, 0]` is channel 0 (red) for every pixel.

The `...` (ellipsis) stands for "all the remaining axes", so `image[..., 0]` means the same as `image[:, :, 0]`.

## Changing values

Indexing and slicing also work on the left of `=`, to change parts of an array:

```python
import numpy as np

readings = np.array([12, 15, -999, 14, -999, 13])
readings[2] = 14
readings[-2] = 13
print(readings)

grid = np.zeros((4, 4), dtype=int)
grid[1:3, 1:3] = 1
grid[0, :] = 9
grid[:, -1] = [5, 6, 7, 8]
print(grid)
```

```text
[12 15 14 14 13 13]
[[9 9 9 5]
 [0 1 1 6]
 [0 1 1 7]
 [0 0 0 8]]
```

Assigning one value to a slice fills the whole slice. Assigning an array works as long as the shapes match (or can be broadcast).

## Slices are views

A slice does **not** copy the data; it is a **view** into the same memory. Changing the slice changes the original:

```python
import numpy as np

prices = np.array([10, 20, 30, 40])
first_two = prices[:2]
first_two[0] = 99
print(prices)
safe = prices[:2].copy()
safe[0] = 1
print(prices)
```

```text
[99 20 30 40]
[99 20 30 40]
```

This makes slicing very fast, even for huge arrays, but it can surprise you. Call `.copy()` when you need an independent piece. The views and copies page goes into detail.

## A practical example: a seating chart

```python
import numpy as np

seats = np.zeros((5, 8), dtype=int)
seats[0, :] = 1
seats[2, 3:5] = 1
seats[:, 0] = 1
print(seats)
print("booked:", seats.sum(), "of", seats.size)
print("free in row 3:", (seats[3] == 0).sum())
print("front row full:", seats[0].all())
```

```text
[[1 1 1 1 1 1 1 1]
 [1 0 0 0 0 0 0 0]
 [1 0 0 1 1 0 0 0]
 [1 0 0 0 0 0 0 0]
 [1 0 0 0 0 0 0 0]]
booked: 14 of 40
free in row 3: 7
front row full: True
```

## Common mistakes

- **Forgetting that indexes start at 0.** The first row is `a[0]`.
- **Expecting `stop` to be included** in a slice. `a[1:3]` is two elements.
- **Using `a[1][2]` style** in hot code: use `a[1, 2]`.
- **Changing a slice and accidentally changing the original.** Use `.copy()`.
- **Indexing past the end**: `a[10]` on a 5-element array raises `IndexError` (slices past the end are fine).

## Summary

- 1D indexing and slicing work like lists: `a[i]`, `a[start:stop:step]`, negative indexes from the end.
- In more dimensions, give one index or slice per axis: `a[row, col]`, `a[:, col]`, `a[r1:r2, c1:c2]`.
- An integer index drops a dimension; a slice keeps it.
- Assigning to an index or slice changes those elements.
- Slices are views of the original data; use `.copy()` for independence.
