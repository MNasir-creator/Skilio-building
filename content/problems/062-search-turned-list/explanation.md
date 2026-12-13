## What the problem asks

Binary search normally needs a sorted list. This list is sorted in two pieces. We still want O(log n).

## The key fact

Cut the range `low..high` at `mid`. **At least one half is properly sorted.** You can tell which one:

- if `numbers[low] <= numbers[mid]`, the **left half** `low..mid` is sorted;
- otherwise the **right half** `mid..high` is sorted.

For the sorted half you know its smallest and largest value (its two ends), so you can tell whether the target is inside it:

- If the target is inside the sorted half, search there.
- If not, it can only be in the other half.

Either way, we drop half the range each step.

## Walk through an example

`[4, 5, 6, 7, 0, 1, 2]`, target 0:

| low | high | mid | numbers[mid] | sorted half | target inside? | next |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 6 | 3 | 7 | left [4..7] | no | low = 4 |
| 4 | 6 | 5 | 1 | left [0..1] | yes (0 ≤ 0 < 1) | high = 4 |
| 4 | 4 | 4 | 0 | found | | **4** |

## Common mistakes

- Using `<` instead of `<=` in `numbers[low] <= numbers[mid]`: when `low == mid`, the "left half" is a single item and is sorted.
- Getting the range checks' `<` and `<=` wrong, which skips the end items.
- Finding the turning point first and then doing a normal binary search also works (two O(log n) searches).

## Full solution

```python
def search_turned(numbers, target):
    low, high = 0, len(numbers) - 1
    while low <= high:
        mid = (low + high) // 2
        if numbers[mid] == target:
            return mid
        if numbers[low] <= numbers[mid]:
            if numbers[low] <= target < numbers[mid]:
                high = mid - 1
            else:
                low = mid + 1
        else:
            if numbers[mid] < target <= numbers[high]:
                low = mid + 1
            else:
                high = mid - 1
    return -1
```

## How fast is it?

- **Time:** O(log n).
- **Extra memory:** O(1).
