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

`[-2, 1, -3, 4, -1, 2, 1, -5, 4]`

| x | current | best |
| --- | --- | --- |
| -2 | -2 | -2 |
| 1 | 1 | 1 |
| -3 | -2 | 1 |
| 4 | 4 | 4 |
| -1 | 3 | 4 |
| 2 | 5 | 5 |
| 1 | 6 | 6 |
| -5 | 1 | 6 |
| 4 | 5 | 6 |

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
