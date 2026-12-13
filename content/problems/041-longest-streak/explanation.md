## What the problem asks

Find the longest block of 1s without a 0 in between.

## The idea

Walk through the results keeping two counters:

- `current`: how many 1s in a row we have **right now**,
- `best`: the longest run seen so far.

A `1` makes `current` one bigger (and maybe a new `best`). A `0` breaks the run, so `current` goes back to 0.

## Walk through an example

`[1, 1, 0, 1, 1, 1]`

| r | current | best |
| --- | --- | --- |
| 1 | 1 | 1 |
| 1 | 2 | 2 |
| 0 | 0 | 2 |
| 1 | 1 | 2 |
| 1 | 2 | 2 |
| 1 | 3 | 3 |

## Common mistakes

- Updating `best` only when a 0 appears: a streak at the very end is then missed. Update `best` whenever `current` grows (or check once more after the loop).
- Counting all 1s instead of 1s in a row.

## Full solution

```python
def longest_streak(results):
    best = current = 0
    for r in results:
        if r == 1:
            current += 1
            best = max(best, current)
        else:
            current = 0
    return best
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(1).
