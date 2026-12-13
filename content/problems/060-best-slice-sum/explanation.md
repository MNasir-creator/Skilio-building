## What the problem asks

Choose a start and an end so that the sum of everything in between is as big as possible. This is the famous **maximum subarray** problem.

## The idea: Kadane's algorithm

Walk through the list and keep `current`: the best sum of a slice that **ends exactly here**.

For a new number `x`, the best slice ending at `x` is either:

- `x` alone (start fresh here), or
- the best slice ending just before, plus `x`.

So `current = max(x, current + x)`. In words: if the slice so far has a negative sum, it only drags `x` down, so drop it and start again.

The answer is the largest `current` we ever see.

## Walk through an example

`[3, -4, 2, 5, -1, 4, -6, 1]`

| x | current | best |
| --- | --- | --- |
| 3 | 3 | 3 |
| -4 | -1 | 3 |
| 2 | 2 | 3 |
| 5 | 7 | 7 |
| -1 | 6 | 7 |
| 4 | 10 | 10 |
| -6 | 4 | 10 |
| 1 | 5 | 10 |

At `2`, the slice so far has sum −1, so it is dropped and a new slice starts. The best slice is `2, 5, -1, 4` = **10**.

## Common mistakes

- Starting `best = 0`: an all-negative list must return its largest (least negative) number, not 0, because the slice cannot be empty.
- Trying every start and end: O(n²) or O(n³).

## Full solution

```python
def best_slice(numbers):
    best = current = numbers[0]
    for x in numbers[1:]:
        current = max(x, current + x)
        best = max(best, current)
    return best
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(1).
