## What the problem asks

Find the block of equal values in a sorted list, using binary search instead of scanning.

## The idea: one helper, used twice

Write `first_at_least(value)`: the first index whose number is **≥ value** (or `len(numbers)` if there is none). This is the "lower bound" binary search:

- if `numbers[mid] < value`, the answer is to the right: `low = mid + 1`;
- else `mid` might be the answer, keep it in range: `high = mid`.

The loop ends when `low == high`, which is the answer.

Then:

- `first = first_at_least(target)`. If that index is past the end or holds a different number, the target is missing.
- `last = first_at_least(target + 1) − 1`: the first index of something bigger than `target`, minus one. (This works for whole numbers.)

## Walk through an example

`[5, 7, 7, 8, 8, 10]`, target 8:

- `first_at_least(8)` → index 3,
- `first_at_least(9)` → index 5 (the 10), so last = 4.

Answer `[3, 4]`.

## Common mistakes

- Finding one 8 with a normal binary search, then walking left and right: that becomes O(n) when the whole list is 8s.
- Off-by-one errors with `high = len(numbers)` vs `len(numbers) − 1`. Here the search range is "half-open": `low` included, `high` excluded.

**Tip:** Python's `bisect.bisect_left` and `bisect.bisect_right` do exactly these two searches.

## Full solution

```python
def first_and_last(numbers, target):
    def first_at_least(value):
        low, high = 0, len(numbers)
        while low < high:
            mid = (low + high) // 2
            if numbers[mid] < value:
                low = mid + 1
            else:
                high = mid
        return low

    start = first_at_least(target)
    if start == len(numbers) or numbers[start] != target:
        return [-1, -1]
    return [start, first_at_least(target + 1) - 1]
```

## How fast is it?

- **Time:** O(log n): two binary searches.
- **Extra memory:** O(1).
