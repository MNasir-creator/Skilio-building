## What the problem asks

Compute all `m × n` distances. With loops that is two nested loops (plus one more over coordinates). NumPy can do it with one expression using **broadcasting in 3 dimensions**.

## Step by step

Shapes: `pa` is `(m, d)` and `pb` is `(n, d)`.

1. `pa[:, None, :]` adds an axis in the middle → shape `(m, 1, d)`.
2. `pb[None, :, :]` adds an axis at the front → shape `(1, n, d)`.
3. Subtracting them, NumPy stretches the size-1 axes → `diff` has shape `(m, n, d)`, and `diff[i, j]` is `a[i] − b[j]`.
4. Square, sum over the last axis (`axis=2`, the coordinates), and take the square root → shape `(m, n)`.

`None` (the same as `np.newaxis`) means "insert an axis of length 1 here".

## The broadcasting rule

Two shapes are compared from the right. Each pair of sizes must be equal, or one of them must be 1 (that one is stretched). `(m, 1, d)` and `(1, n, d)` → `(m, n, d)`.

## Walk through an example

`a[1] = (3, 4)` and `b[1] = (6, 8)`: difference `(−3, −4)`, squares `9 + 16 = 25`, root **5.0**.

## Memory note

The `(m, n, d)` array can be large. A common trick for big data is `|x − y|² = |x|² + |y|² − 2·x·y`, using one matrix product. It saves memory but can give tiny negative values from rounding, so clip them at 0 before the square root.

## Common mistakes

- Subtracting `pa - pb` directly: shapes `(m, d)` and `(n, d)` do not broadcast unless `m == n` (and then it is the wrong thing).
- Summing over the wrong axis.

## Full solution

```python
import numpy as np


def distance_table(a, b):
    pa = np.asarray(a, dtype=float)
    pb = np.asarray(b, dtype=float)
    diff = pa[:, None, :] - pb[None, :, :]
    return np.sqrt((diff ** 2).sum(axis=2)).tolist()
```

## How fast is it?

- **Time:** O(m × n × d).
- **Extra memory:** O(m × n × d) for the differences.
