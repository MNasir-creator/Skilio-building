## What the problem asks

Choose a set of houses with no two next to each other so that the sum is as large as possible.

## Why greedy fails

"Take every other house" (all even or all odd positions) is not always best: in `[2, 1, 1, 2]` the best is houses 0 and 3 (total 4).

## The idea: two running answers

Walk along the houses and keep two numbers:

- `take`: the best total if we **take** the current house,
- `skip`: the best total if we **skip** the current house.

For the next house with value `v`:

- To take it, the previous house must have been skipped: `new_take = skip + v`.
- To skip it, the previous house could be taken or skipped, whichever is better: `new_skip = max(take, skip)`.

The answer is `max(take, skip)` at the end. This is dynamic programming with only two variables.

## Walk through an example

`[2, 7, 9, 3, 1]`

| v | take | skip |
| --- | --- | --- |
| start | 0 | 0 |
| 2 | 2 | 0 |
| 7 | 7 | 2 |
| 9 | 11 | 7 |
| 3 | 10 | 11 |
| 1 | 12 | 11 |

Answer: **12**.

## Common mistakes

- Updating `take` first and then using the **new** `take` to compute `skip` (use simultaneous assignment or a temporary variable).
- The plain recursive "take or skip" without remembering results: exponential time.

## Full solution

```python
def best_collection(values):
    take, skip = 0, 0
    for v in values:
        take, skip = skip + v, max(take, skip)
    return max(take, skip)
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(1).
