## What the problem asks

Keep reporting the middle of a growing collection of numbers.

## The idea: two heaps, a lower half and an upper half

Split the numbers seen so far into two halves:

- `low`: the **smaller** half, as a **max-heap** (its largest value is on top),
- `high`: the **larger** half, as a **min-heap** (its smallest value is on top).

Keep them balanced so that `low` has the same number of items as `high`, or one more. Then:

- odd count → the median is the top of `low`,
- even count → the median is the average of the two tops.

Python's `heapq` only makes min-heaps, so `low` stores **negative** numbers: the smallest negative is the largest original value.

## For each new number

1. Put it in `low` if it is not bigger than `low`'s top; otherwise in `high`.
2. Rebalance: if `low` has two more than `high`, move `low`'s top to `high`; if `high` has more than `low`, move `high`'s top to `low`.
3. Read the median from the tops.

Each step is O(log n).

## Walk through an example

`[5, 15, 1, 3]`

| x | low (max-heap) | high (min-heap) | median |
| --- | --- | --- | --- |
| 5 | [5] | [] | 5.0 |
| 15 | [5] | [15] | 10.0 |
| 1 | [5, 1] | [15] | 5.0 |
| 3 | [3, 1] | [5, 15] | (3 + 5) / 2 = 4.0 |

## Common mistakes

- Forgetting the minus signs for the max-heap.
- Not rebalancing, so the tops are no longer the middle values.
- Sorting the whole list after each number: O(n² log n).

## Full solution

```python
import heapq


def running_medians(stream):
    low = []
    high = []
    result = []
    for x in stream:
        if low and x > -low[0]:
            heapq.heappush(high, x)
        else:
            heapq.heappush(low, -x)
        if len(low) > len(high) + 1:
            heapq.heappush(high, -heapq.heappop(low))
        elif len(high) > len(low):
            heapq.heappush(low, -heapq.heappop(high))
        if len(low) > len(high):
            result.append(float(-low[0]))
        else:
            result.append((-low[0] + high[0]) / 2)
    return result
```

## How fast is it?

- **Time:** O(n log n): each number costs O(log n).
- **Extra memory:** O(n) for the two heaps.
