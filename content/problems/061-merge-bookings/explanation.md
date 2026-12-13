## What the problem asks

Combine ranges that share at least one point, so that the result has no overlaps.

## The idea: sort, then sweep

After sorting by start time, any booking can only overlap with the **last merged** range (everything before it ends earlier). So:

1. Sort the bookings by start.
2. Walk through them, keeping a list `merged`.
3. If the current booking starts **at or before** the end of the last merged range, they overlap: stretch the last range's end to `max(old end, current end)`.
4. Otherwise it starts a new merged range.

## Walk through an example

Sorted: `[1, 3], [2, 6], [8, 10], [15, 18]`

| booking | last merged | action | merged |
| --- | --- | --- | --- |
| [1, 3] | – | new | [[1, 3]] |
| [2, 6] | [1, 3] | 2 ≤ 3 → end = 6 | [[1, 6]] |
| [8, 10] | [1, 6] | 8 > 6 → new | [[1, 6], [8, 10]] |
| [15, 18] | [8, 10] | new | [[1, 6], [8, 10], [15, 18]] |

## Common mistakes

- Setting the end to the current booking's end instead of the `max`: `[1, 10]` then `[2, 3]` would shrink to `[1, 3]`.
- Using `<` instead of `<=`, so touching ranges like `[1, 4]` and `[4, 5]` are not merged.
- Not sorting first.

## Full solution

```python
def merge_bookings(bookings):
    merged = []
    for start, end in sorted(bookings):
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged
```

## How fast is it?

- **Time:** O(n log n) for the sort; the sweep is O(n).
- **Extra memory:** O(n) for the result.
