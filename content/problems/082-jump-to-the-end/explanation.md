## What the problem asks

Is the last position reachable from the first, if from each position you can jump any number of steps from 1 up to the number written there?

## The idea: track the furthest reachable position

Walk through the positions from left to right and keep `furthest`: the furthest position we know we can reach.

- If the current position `i` is **beyond** `furthest`, we can never get here, so we can never reach the end → `False`.
- Otherwise, from here we can reach up to `i + jumps[i]`; update `furthest`.

If the loop finishes, every position (including the last) was reachable.

This is a **greedy** idea: we never need to know *how* we reach a position, only how far we can get.

## Walk through an example

`[3, 2, 1, 0, 4]`

| i | jumps[i] | furthest before | furthest after |
| --- | --- | --- | --- |
| 0 | 3 | 0 | 3 |
| 1 | 2 | 3 | 3 |
| 2 | 1 | 3 | 3 |
| 3 | 0 | 3 | 3 |
| 4 | | 3 | 4 > 3 → **False** |

## Common mistakes

- Always jumping the maximum distance: from `[2, 3, 1, 1, 4]` you should jump 1 step to the 3, not 2 steps to the 1.
- Trying every possible path: exponential time.

## Full solution

```python
def can_reach_end(jumps):
    furthest = 0
    for i, j in enumerate(jumps):
        if i > furthest:
            return False
        furthest = max(furthest, i + j)
    return True
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(1).
