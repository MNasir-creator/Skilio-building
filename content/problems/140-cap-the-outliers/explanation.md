## What the problem asks

Find the "normal" range around the mean, measured in standard deviations, and pull every value outside it back to the nearest edge of the range.

## The NumPy tools

- `arr.mean()` and `arr.std()` give the mean and the population standard deviation in one call each.
- `np.clip(arr, low, high)` replaces every value below `low` with `low` and every value above `high` with `high`, for the whole array at once. It is the vectorised version of `min(max(v, low), high)`.

## Steps

1. `arr = np.asarray(values, dtype=float)`.
2. `m = arr.mean()`, `s = arr.std()`.
3. `np.clip(arr, m - limit * s, m + limit * s).tolist()`.

All the bounds are computed **once from the original data**, before any value is changed.

## Walk through an example

`[1, 2, 3, 4, 100]` with `limit = 1`:

- mean `m = 110 / 5 = 22`;
- deviations from 22: −21, −20, −19, −18, 78; squares add up to 441 + 400 + 361 + 324 + 6084 = 7610; `s = √(7610 / 5) = √1522 ≈ 39.01`;
- range: `22 − 39.01 ≈ −17.01` to `22 + 39.01 ≈ 61.01`.

Only 100 is outside, so it becomes about **61.01**. (The exact answer is `[1.0, 2.0, 3.0, 4.0, 61.0128...]`.)

Notice how much the single outlier itself pushes the mean and the standard deviation up. That is why more robust methods use the median and quartiles instead.

## Common mistakes

- Using the sample standard deviation (`ddof=1`); the task asks for the population one.
- Removing outliers instead of capping them (the list must keep its length).
- Recomputing the mean after changing some values.

## Full solution

```python
import numpy as np


def cap_outliers(values, limit):
    arr = np.asarray(values, dtype=float)
    m = arr.mean()
    s = arr.std()
    return np.clip(arr, m - limit * s, m + limit * s).tolist()
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(n).
