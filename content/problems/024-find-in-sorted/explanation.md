## What the problem asks

Find a value in a **sorted** list quickly. Sorting is the key: it lets us throw away half of the list at every step.

## The idea: binary search

Look at the middle item:

- if it is the target, done;
- if it is **smaller** than the target, the target can only be on the **right**, so drop the left half;
- if it is **larger**, the target can only be on the **left**, so drop the right half.

Each step halves the search range. A list of 1,000,000 items needs at most about 20 steps (2^20 ≈ 1,000,000).

## Step by step

1. `low = 0`, `high = len(numbers) - 1`: the range we still search, both ends included.
2. While `low <= high`:
   - `mid = (low + high) // 2`
   - compare and move `low` to `mid + 1` or `high` to `mid - 1`.
3. If the range becomes empty (`low > high`), the target is not there → `-1`.

## Walk through an example

`[-1, 0, 3, 5, 9, 12]`, target 9:

| low | high | mid | numbers[mid] | action |
| --- | --- | --- | --- | --- |
| 0 | 5 | 2 | 3 | 3 < 9 → low = 3 |
| 3 | 5 | 4 | 9 | found → **4** |

## Common mistakes

- `while low < high` (missing the `=`) can skip the last remaining item.
- Setting `low = mid` instead of `mid + 1`: the loop can get stuck forever.
- `target in numbers` or `numbers.index(target)` scan the whole list: O(n).

**Tip:** Python's `bisect` module has ready-made binary search helpers.

## Full solution

```python
def find_sorted(numbers, target):
    low, high = 0, len(numbers) - 1
    while low <= high:
        mid = (low + high) // 2
        if numbers[mid] == target:
            return mid
        if numbers[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1
```

## How fast is it?

- **Time:** O(log n).
- **Extra memory:** O(1).
