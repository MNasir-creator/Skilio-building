## What the problem asks

A moving average replaces each group of `window` neighbouring values with their mean. It smooths noisy data, for example daily sales or sensor readings.

## The simple way

For every start position, take the slice of `window` values and average it. That costs `window` additions per output, O(n × window) in total.

## The fast way: prefix sums (cumulative sums)

Build `sums`, where `sums[i]` is the total of the first `i` values (with `sums[0] = 0`):

```python
sums = np.cumsum(np.insert(arr, 0, 0.0))
```

Then the total of any window is a **difference of two prefix sums**: values `i` to `i + window − 1` add up to `sums[i + window] − sums[i]`.

With NumPy slicing we get all window totals at once:

```python
sums[window:] - sums[:-window]
```

Divide by `window` and convert with `.tolist()`.

## Walk through an example

`[1, 2, 3, 4, 5]`, window 2: `sums = [0, 1, 3, 6, 10, 15]`.

`sums[2:] = [3, 6, 10, 15]` and `sums[:-2] = [0, 1, 3, 6]` → differences `[3, 5, 7, 9]` → divided by 2 → `[1.5, 2.5, 3.5, 4.5]`.

## Other ways

`np.convolve(arr, np.ones(window) / window, mode="valid")` gives the same result.

## Common mistakes

- Forgetting the `window > len(values)` case.
- Off-by-one: the output has `n − window + 1` values.
- Returning a NumPy array instead of a list.

## Full solution

```python
import numpy as np


def moving_average(values, window):
    arr = np.asarray(values, dtype=float)
    if window > len(arr):
        return []
    sums = np.cumsum(np.insert(arr, 0, 0.0))
    return ((sums[window:] - sums[:-window]) / window).tolist()
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(n) for the prefix sums.
