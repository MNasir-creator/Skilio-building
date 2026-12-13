## What the problem asks

Standardising (also called the z-score) puts every column on the same scale: afterwards each column has mean 0 and standard deviation 1. Machine-learning models often need this when columns use very different units (for example age in years and income in dollars).

## The NumPy idea: per-column statistics + broadcasting

1. `mean = arr.mean(axis=0)` and `std = arr.std(axis=0)`: one value per column, shape `(columns,)`.
2. `arr - mean`: NumPy lines up the last dimension, so each column's mean is subtracted from that column in every row. No loop needed.
3. Divide by `std` the same way.

## The zero-variance problem

A constant column has `std = 0`, and dividing would give `nan` (0 / 0). The safe way:

- Replace the zeros with 1 before dividing: `safe = np.where(std == 0, 1.0, std)`.
- Afterwards set those columns to 0 with a **boolean mask over the columns**: `out[:, std == 0] = 0.0`.

(For a constant column, `arr − mean` is already 0, so dividing by 1 also gives 0. The last line just makes that explicit.)

## Walk through an example

Column 0 is `[1, 3, 5]`: mean 3, population std = √((4 + 0 + 4) / 3) ≈ 1.633. So `(1 − 3) / 1.633 ≈ −1.2247`, then 0, then 1.2247. Column 1 is constant → zeros.

## Common mistakes

- Using `axis=1` (standardising rows instead of columns).
- Using the sample standard deviation (`ddof=1`); the task asks for the population one.
- Letting `nan` appear for constant columns.

## Full solution

```python
import numpy as np


def standardize(rows):
    arr = np.asarray(rows, dtype=float)
    mean = arr.mean(axis=0)
    std = arr.std(axis=0)
    safe = np.where(std == 0, 1.0, std)
    out = (arr - mean) / safe
    out[:, std == 0] = 0.0
    return out.tolist()
```

## How fast is it?

- **Time:** O(rows × columns).
- **Extra memory:** O(rows × columns).
