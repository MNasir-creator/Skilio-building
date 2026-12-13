## What the problem asks

Shift and stretch the numbers so they fit exactly between 0 and 1, keeping their order and relative distances.

## The NumPy idea: work on the whole array at once

In plain Python you would loop over the list. In NumPy, arithmetic between an **array** and a **single number** is applied to every element automatically (this is called *broadcasting*):

```python
arr - low            # subtract low from every element
(arr - low) / span   # divide every element
```

This runs in fast compiled code instead of a Python loop, which matters a lot for big data.

## Steps

1. `arr = np.asarray(values, dtype=float)`: turn the list into a float array.
2. Handle the empty case first: `arr.min()` raises an error on an empty array.
3. `low, high = arr.min(), arr.max()`.
4. If `high == low`, every value is the same. The formula would divide by zero, so return zeros.
5. Otherwise return `((arr - low) / (high - low)).tolist()`.

`.tolist()` turns the NumPy array back into a normal Python list of floats.

## Walk through an example

`[10, 20, 15, 30]`: low = 10, high = 30, span = 20.

| value | (value − 10) / 20 |
| --- | --- |
| 10 | 0.0 |
| 20 | 0.5 |
| 15 | 0.25 |
| 30 | 1.0 |

## Common mistakes

- Dividing by zero when all values are equal (NumPy gives `nan` with a warning).
- Calling `min()` on an empty array.
- Returning the NumPy array instead of a list (the task asks for a list).

## Full solution

```python
import numpy as np


def scale_to_unit(values):
    arr = np.asarray(values, dtype=float)
    if arr.size == 0:
        return []
    low, high = arr.min(), arr.max()
    if high == low:
        return np.zeros_like(arr).tolist()
    return ((arr - low) / (high - low)).tolist()
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(n) for the new array.
