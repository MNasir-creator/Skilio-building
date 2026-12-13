## What the problem asks

Find the longest chain where both width and height grow strictly. With one dimension, this would be the **longest increasing subsequence** (LIS). The trick is to reduce two dimensions to one.

## Step 1: sort by width

After sorting by width, any chain must go left to right in the sorted list. Now we only need the heights to increase... except for one problem: two boxes with the **same width** cannot nest, but their heights might still increase.

## Step 2: break ties by height, descending

Sort by width ascending, and for equal widths by height **descending**. Then boxes with the same width have decreasing heights, so a strictly increasing sequence of heights can never contain two of them.

## Step 3: LIS of the heights in O(n log n)

Keep `tails`, where `tails[k]` is the smallest possible last height of an increasing chain of length `k + 1`. For each height `h`:

- find the first position `i` where `tails[i] >= h` (`bisect_left`),
- if `i` is at the end, the longest chain grows by one; otherwise replace `tails[i]` with the smaller `h`.

The answer is `len(tails)`.

## Walk through an example

Sorted: `[2,3], [5,4], [6,7], [6,4]` → heights `3, 4, 7, 4`.

| h | tails |
| --- | --- |
| 3 | [3] |
| 4 | [3, 4] |
| 7 | [3, 4, 7] |
| 4 | [3, 4, 7] (replaces 4 with 4) |

Answer **3**.

## Common mistakes

- Sorting equal widths by ascending height: `[6,4]` then `[6,7]` would wrongly count as nesting.
- Using `bisect_right`, which allows equal heights.
- The O(n²) DP is correct but too slow for 6,000 boxes.

## Full solution

```python
from bisect import bisect_left


def most_nested(boxes):
    ordered = sorted(boxes, key=lambda b: (b[0], -b[1]))
    tails = []
    for _, h in ordered:
        i = bisect_left(tails, h)
        if i == len(tails):
            tails.append(h)
        else:
            tails[i] = h
    return len(tails)
```

## How fast is it?

- **Time:** O(n log n).
- **Extra memory:** O(n).
