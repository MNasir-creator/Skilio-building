## What the problem asks

Average every column of a 2-D table.

## The NumPy idea: the `axis` argument

A 2-D array has two **axes**:

- `axis=0` runs **down** the rows (it goes through the rows of one column),
- `axis=1` runs **across** the columns (it goes through the columns of one row).

When you call `arr.mean(axis=0)`, NumPy averages **along** axis 0, so that axis disappears and you get one number **per column**. `arr.mean(axis=1)` would give one number per row, and `arr.mean()` one number for the whole table.

A simple way to remember: the axis you name is the one that gets "squashed".

## Steps

1. `np.asarray(rows, dtype=float)`: shape `(number of rows, number of columns)`.
2. `.mean(axis=0)`: shape `(number of columns,)`.
3. `.tolist()`.

## Walk through an example

```
[[1, 2, 3],
 [4, 5, 6]]
```

Column 0: (1 + 4) / 2 = 2.5, column 1: 3.5, column 2: 4.5 → `[2.5, 3.5, 4.5]`.

## Common mistakes

- `axis=1` gives the row averages instead.
- Forgetting `.tolist()`.
- Looping in Python with `zip(*rows)`: correct, but the point of the exercise is to let NumPy do it.

## Full solution

```python
import numpy as np


def column_means(rows):
    return np.asarray(rows, dtype=float).mean(axis=0).tolist()
```

## How fast is it?

- **Time:** O(rows × columns).
- **Extra memory:** O(rows × columns) for the array.
