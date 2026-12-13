## What the problem asks

Count pairs that are in the wrong order. Checking every pair is O(n²): about 160 million pairs for 18,000 numbers.

## The idea: count while merge sorting

Merge sort splits the list into halves, sorts each half, and merges them. Every out-of-order pair is one of three kinds:

1. both numbers in the left half → counted while sorting the left half,
2. both in the right half → counted while sorting the right half,
3. one in each half → counted **during the merge**.

During the merge both halves are sorted. When the next number from the **right** half is smaller than the next number from the **left** half, it is also smaller than **every remaining** left number (they are sorted). So it forms `len(left) − i` out-of-order pairs in one go.

## Walk through an example

`[2, 4, 1, 3, 5]` → halves `[2, 4]` (0 pairs) and `[1, 3, 5]` (0 pairs).

Merge:

| left next | right next | action | count |
| --- | --- | --- | --- |
| 2 | 1 | take 1, it jumps over 2 and 4 | +2 |
| 2 | 3 | take 2 | |
| 4 | 3 | take 3, jumps over 4 | +1 |
| 4 | 5 | take 4 | |

Total **3**.

## Other approaches

A Fenwick tree (as in "count smaller numbers to the right") also works in O(n log n).

## Common mistakes

- Counting equal numbers: use strict `<` so ties are not counted.
- Adding only 1 instead of `len(left) − i`.

## Full solution

```python
def count_out_of_order(numbers):
    def sort_count(items):
        if len(items) <= 1:
            return items, 0
        mid = len(items) // 2
        left, a = sort_count(items[:mid])
        right, b = sort_count(items[mid:])
        merged = []
        count = a + b
        i = j = 0
        while i < len(left) and j < len(right):
            if right[j] < left[i]:
                merged.append(right[j])
                count += len(left) - i
                j += 1
            else:
                merged.append(left[i])
                i += 1
        merged += left[i:]
        merged += right[j:]
        return merged, count

    return sort_count(list(numbers))[1]
```

## How fast is it?

- **Time:** O(n log n).
- **Extra memory:** O(n).
