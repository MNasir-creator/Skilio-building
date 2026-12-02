---
title: Broadcasting rules in depth
summary: How NumPy combines arrays of different shapes - the two broadcasting rules, rows versus columns, centring and scaling data, distance tables and common shape errors.
chapter: Computing
minutes: 11
quiz:
  - q: "Can shapes (4, 3) and (3,) be broadcast together?"
    kind: single
    options: ["Yes, the row of 3 is applied to each of the 4 rows", "No, the shapes differ"]
    correct: [0]
    explain: "Trailing dimensions match (3 and 3), and the missing dimension is treated as 1."
  - q: "Can shapes (4, 3) and (4,) be broadcast together?"
    kind: single
    options: ["Yes", "No, the last dimensions 3 and 4 differ and neither is 1"]
    correct: [1]
    explain: "Reshape the (4,) array to (4, 1) to apply it per row."
  - q: "What shape do (3, 1) and (1, 4) broadcast to?"
    kind: single
    options: ["(3, 4)", "(1, 1)", "They are incompatible"]
    correct: [0]
    explain: "Each size-1 dimension stretches to match the other: a 3 x 4 table."
  - q: "How do you subtract each column's mean from a table `x`?"
    kind: single
    options: ["x - x.mean(axis=0)", "x - x.mean(axis=1)", "x - x.mean()"]
    correct: [0]
    explain: "mean(axis=0) gives one value per column, shape (cols,), which broadcasts across the rows."
---
On the previous page, a row of prices multiplied every row of a sales table: an example of **broadcasting**, NumPy's way of combining arrays with different shapes. Broadcasting is what lets you subtract an average from every row, scale each column by its own factor, or build a whole table of distances from two lists, all without loops and without copying data. It follows two simple rules. Once you know them, shape errors stop being mysterious.

## The idea

When two arrays have different shapes, NumPy tries to **stretch** the smaller one to match the larger one, as if it had been repeated, without actually copying it in memory:

```python
import numpy as np

table = np.array([[1, 2, 3], [4, 5, 6]])
print(table + 10)
print(table + np.array([100, 200, 300]))
print(table + np.array([[1000], [2000]]))
```

```text
[[11 12 13]
 [14 15 16]]
[[101 202 303]
 [104 205 306]]
[[1001 1002 1003]
 [2004 2005 2006]]
```

- A single number is stretched to every element.
- A row of 3 is stretched down both rows.
- A **column** of 2 (shape `(2, 1)`) is stretched across all three columns.

## The two rules

NumPy compares the shapes **from the right** (the last dimension first):

1. If one array has fewer dimensions, its shape is padded with 1s **on the left**.
2. Two dimensions are compatible if they are **equal**, or if one of them is **1**. A size-1 dimension is stretched to match.

If any pair of dimensions is incompatible, NumPy raises an error.

Let us apply the rules to some shapes:

| Shape A | Shape B | Padded B | Result |
|---|---|---|---|
| (2, 3) | (3,) | (1, 3) | (2, 3) |
| (2, 3) | (2, 1) | (2, 1) | (2, 3) |
| (3, 1) | (1, 4) | (1, 4) | (3, 4) |
| (5, 4, 3) | (3,) | (1, 1, 3) | (5, 4, 3) |
| (2, 3) | (2,) | (1, 2) | error: 3 versus 2 |

`np.broadcast_shapes` checks shapes without doing any maths:

```python
import numpy as np

print(np.broadcast_shapes((2, 3), (3,)))
print(np.broadcast_shapes((3, 1), (1, 4)))
print(np.broadcast_shapes((5, 4, 3), (3,)))
try:
    np.broadcast_shapes((2, 3), (2,))
except ValueError:
    print("ValueError: (2, 3) and (2,) do not broadcast")
```

```text
(2, 3)
(3, 4)
(5, 4, 3)
ValueError: (2, 3) and (2,) do not broadcast
```

## Rows versus columns

The most common confusion is wanting to apply a 1D array **per row** instead of per column. A 1D array of length n lines up with the **last** axis (the columns). To line up with the rows, turn it into a column of shape `(n, 1)`:

```python
import numpy as np

sales = np.array([
    [10, 20, 30],
    [40, 50, 60],
])
row_totals = sales.sum(axis=1)
print(row_totals, row_totals.shape)
try:
    sales / row_totals
except ValueError:
    print("shapes (2, 3) and (2,) do not broadcast")
shares = sales / row_totals[:, np.newaxis]
print(shares.round(3))
```

```text
[ 60 150] (2,)
shapes (2, 3) and (2,) do not broadcast
[[0.167 0.333 0.5  ]
 [0.267 0.333 0.4  ]]
```

`row_totals[:, np.newaxis]` has shape `(2, 1)`, so each row is divided by its own total, giving each value's share of its row. `reshape(-1, 1)` does the same.

### keepdims

Aggregations accept `keepdims=True`, which keeps the collapsed axis with size 1, so the result broadcasts back correctly without reshaping:

```python
import numpy as np

sales = np.array([[10, 20, 30], [40, 50, 60]])
totals = sales.sum(axis=1, keepdims=True)
print(totals.shape)
print((sales / totals).round(3))
```

```text
(2, 1)
[[0.167 0.333 0.5  ]
 [0.267 0.333 0.4  ]]
```

## Centring and scaling data

Broadcasting makes a standard data-science step, **standardising** each column, a one-liner. Subtract each column's mean and divide by its standard deviation:

```python
import numpy as np

# columns: height (cm), weight (kg), age (years)
people = np.array([
    [150.0, 50.0, 14.0],
    [162.0, 58.0, 16.0],
    [175.0, 72.0, 25.0],
    [181.0, 80.0, 31.0],
])
means = people.mean(axis=0)
stds = people.std(axis=0)
print(means.round(2), means.shape)
z = (people - means) / stds
print(z.round(2))
print(np.allclose(z.mean(axis=0), 0), np.allclose(z.std(axis=0), 1))
```

```text
[167.   65.   21.5] (3,)
[[-1.42 -1.28 -1.09]
 [-0.42 -0.6  -0.8 ]
 [ 0.67  0.6   0.51]
 [ 1.17  1.28  1.38]]
True True
```

`means` has shape `(3,)`, so it broadcasts down the 4 rows. After standardising, each column has mean 0 and standard deviation 1, so height in centimetres and age in years become comparable. Many machine-learning models need exactly this step.

Scaling to the range 0 to 1 (min-max scaling) works the same way:

```python
import numpy as np

people = np.array([[150.0, 50.0], [162.0, 58.0], [175.0, 72.0], [181.0, 80.0]])
low, high = people.min(axis=0), people.max(axis=0)
print(((people - low) / (high - low)).round(2))
```

```text
[[0.   0.  ]
 [0.39 0.27]
 [0.81 0.73]
 [1.   1.  ]]
```

## Outer operations: every combination

Combining a column `(n, 1)` with a row `(1, m)` gives an `(n, m)` table of **every combination**. This builds multiplication tables, price lists and distance tables:

```python
import numpy as np

rows = np.arange(1, 6)[:, np.newaxis]
cols = np.arange(1, 6)
print(rows * cols)
```

```text
[[ 1  2  3  4  5]
 [ 2  4  6  8 10]
 [ 3  6  9 12 15]
 [ 4  8 12 16 20]
 [ 5 10 15 20 25]]
```

A practical version: the price of each product at several discount levels:

```python
import numpy as np

prices = np.array([20.0, 45.0, 120.0])
discounts = np.array([0.0, 0.1, 0.25])
table = prices[:, np.newaxis] * (1 - discounts)
print(table)
```

```text
[[ 20.    18.    15.  ]
 [ 45.    40.5   33.75]
 [120.   108.    90.  ]]
```

### A distance table

Given points as (x, y) coordinates, broadcasting computes the distance between **every pair** in one expression:

```python
import numpy as np

points = np.array([[0, 0], [3, 4], [6, 8], [0, 5]])
diff = points[:, np.newaxis, :] - points[np.newaxis, :, :]
print(diff.shape)
distances = np.sqrt((diff ** 2).sum(axis=2))
print(distances.round(1))
```

```text
(4, 4, 2)
[[ 0.   5.  10.   5. ]
 [ 5.   0.   5.   3.2]
 [10.   5.   0.   6.7]
 [ 5.   3.2  6.7  0. ]]
```

The shapes are `(4, 1, 2)` and `(1, 4, 2)`, which broadcast to `(4, 4, 2)`: every point minus every other point. Summing the squared differences along the last axis gives a 4 × 4 table of distances. This pattern is the core of nearest-neighbour search and clustering.

## Memory: broadcasting does not copy

The stretching is virtual. `np.broadcast_to` shows the stretched array without using extra memory:

```python
import numpy as np

row = np.array([1, 2, 3])
stretched = np.broadcast_to(row, (1000, 3))
print(stretched.shape, np.shares_memory(row, stretched))
```

```text
(1000, 3) True
```

The result of a calculation is a full new array, though: an `(n, 1)` by `(1, m)` operation creates `n × m` values. With huge inputs, check the result size before running it.

## Common mistakes

- **Applying a 1D array per row** when it lines up with columns: reshape it to `(n, 1)` or use `keepdims=True`.
- **Square tables hide bugs**: with a 3 × 3 table, a per-column operation and a per-row one both run without error but give different answers. Check shapes deliberately.
- **Accidentally creating a huge outer table**, for example `(1_000_000, 1)` combined with `(1, 1_000_000)`.
- **Reading the shapes from the left**: the rules compare from the right.

## Summary

- Broadcasting stretches size-1 (or missing) dimensions so arrays of different shapes combine.
- Compare shapes from the right: dimensions must be equal or one of them must be 1.
- A 1D array lines up with the last axis; use `[:, np.newaxis]` or `keepdims=True` to work per row.
- Column statistics broadcast back for centring and scaling: `(x - x.mean(axis=0)) / x.std(axis=0)`.
- A column combined with a row gives every combination: outer tables and distance matrices.
