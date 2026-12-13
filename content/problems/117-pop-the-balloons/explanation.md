## What the problem asks

Choose the popping order that scores the most. There are n! orders, so we cannot try them all.

## The trick: think about the **last** balloon, not the first

If you think about which balloon to pop **first**, its neighbours change afterwards and the two sides get tangled together.

Instead, fix two balloons `left` and `right` that are still standing, and look at the balloons **strictly between** them. Ask: which of those is popped **last**? Call it `last`.

- When `last` is popped, everything between `left` and `right` is gone, so its neighbours are exactly `left` and `right`: it scores `nums[left] × nums[last] × nums[right]`.
- Before that, the balloons between `left` and `last` and those between `last` and `right` were popped **independently** (they never touch each other, because `last` stands between them).

So:

> `best[left][right] = max over last of best[left][last] + nums[left] × nums[last] × nums[right] + best[last][right]`

Add an imaginary balloon `1` at each end so the edges work, and compute `best` for small gaps first (interval dynamic programming). The answer is `best[0][n − 1]`.

## Walk through an example

`[3, 1, 5, 8]` → `nums = [1, 3, 1, 5, 8, 1]`. For the whole range, choosing balloon `8` as the last gives `best[0][4] + 1 × 8 × 1`, and so on. Filling the table gives **167**.

## Common mistakes

- Greedy rules like "always pop the smallest first" fail on many inputs.
- Thinking about the first balloon popped instead of the last.
- Forgetting the imaginary 1s at both ends.

## Full solution

```python
def most_points(values):
    nums = [1] + values + [1]
    n = len(nums)
    best = [[0] * n for _ in range(n)]
    for width in range(2, n):
        for left in range(0, n - width):
            right = left + width
            top = 0
            for last in range(left + 1, right):
                score = best[left][last] + nums[left] * nums[last] * nums[right] + best[last][right]
                if score > top:
                    top = score
            best[left][right] = top
    return best[0][n - 1]
```

## How fast is it?

- **Time:** O(n³).
- **Extra memory:** O(n²).
