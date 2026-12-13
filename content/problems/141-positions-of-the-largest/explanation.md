## What the problem asks

Not the largest **values**, but **where** they are. This comes up a lot: "which 5 products sold best?", "which pixels are brightest?".

## The NumPy tool: `argsort`

`np.argsort(arr)` returns the **positions** that would sort the array, from the smallest value to the largest. For example `np.argsort([30, 10, 20])` is `[1, 2, 0]`.

We want the largest first. The easy trick is to sort the **negated** values: the largest value becomes the most negative, so it comes first.

## Ties: `kind="stable"`

A **stable** sort keeps equal items in their original order. With `-arr` and a stable sort, equal values keep increasing positions, which is exactly the tie rule. NumPy's default sort (quicksort) is **not** stable, so ties could come out in any order.

Do **not** use `argsort(arr)[::-1]`: reversing a stable ascending sort puts equal values in **decreasing** position order.

## Walk through an example

`[10, 50, 20, 50, 5]` → negated `[-10, -50, -20, -50, -5]` → stable argsort `[1, 3, 2, 0, 4]` → first 3: `[1, 3, 2]`.

## Going faster

`np.argpartition` finds the `k` largest in O(n) without fully sorting, but then you must sort those `k` yourself (and handle ties carefully). For this problem `argsort` is fast enough.

## Common mistakes

- Reversing an ascending argsort (breaks the tie order).
- Returning values instead of positions.

## Full solution

```python
import numpy as np


def top_positions(values, k):
    arr = np.asarray(values)
    order = np.argsort(-arr, kind="stable")
    return order[:k].tolist()
```

## How fast is it?

- **Time:** O(n log n).
- **Extra memory:** O(n).
