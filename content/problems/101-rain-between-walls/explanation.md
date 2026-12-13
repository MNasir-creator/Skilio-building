## What the problem asks

Above each position, water rises to the level of the **lower** of the two highest walls around it (the highest wall on its left and the highest wall on its right). The water above position `i` is

> min(highest on the left, highest on the right) − heights[i]

(including position `i` itself in both maxima, so it is never negative).

## Step 1: a clear O(n) solution with two lists

Compute `left_max[i]` (highest wall from the start up to `i`) in one pass and `right_max[i]` (highest wall from `i` to the end) in a backwards pass. Then add up `min(left_max[i], right_max[i]) − heights[i]`. This is O(n) time and O(n) memory, and a great answer.

## Step 2: two pointers with O(1) memory (used below)

Walk inwards from both ends, keeping `left_max` and `right_max` so far.

The key insight: if `heights[left] < heights[right]`, then the right side already has a wall at least as high as `heights[left]`... and more importantly, **the water at `left` is decided by `left_max`**: whatever is further right, there is a wall (`heights[right]`) higher than everything that limits us on the left. So we can safely settle position `left`, add `left_max − heights[left]`, and move on. The same reasoning works from the right side in the other case.

## Walk through an example

`[3, 0, 2, 0, 4]`

| left | right | compare | settle | water added | total |
| --- | --- | --- | --- | --- | --- |
| 0 (3) | 4 (4) | 3 < 4 | left, left_max 3 | 0 | 0 |
| 1 (0) | 4 | 0 < 4 | left | 3 − 0 = 3 | 3 |
| 2 (2) | 4 | 2 < 4 | left | 3 − 2 = 1 | 4 |
| 3 (0) | 4 | 0 < 4 | left | 3 − 0 = 3 | **7** |

Now `left` meets `right`, so we stop: **7**.

## Common mistakes

- Using only the highest wall on **one** side.
- Recomputing the left and right maxima for every position: O(n²).
- Counting water above the first or last wall (it flows away).

## Full solution

```python
def trapped_rain(heights):
    left, right = 0, len(heights) - 1
    left_max = right_max = 0
    water = 0
    while left < right:
        if heights[left] < heights[right]:
            left_max = max(left_max, heights[left])
            water += left_max - heights[left]
            left += 1
        else:
            right_max = max(right_max, heights[right])
            water += right_max - heights[right]
            right -= 1
    return water
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(1).
