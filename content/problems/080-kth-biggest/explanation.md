## What the problem asks

If the list were sorted from largest to smallest, which value would be at position `k`?

## Simple way

`sorted(numbers, reverse=True)[k - 1]`: correct, O(n log n).

## The idea: keep only the k biggest values in a min-heap

A **heap** (Python's `heapq`) is a list arranged so that the **smallest** item is always at `heap[0]`, with adding and removing in O(log size).

Keep a heap of at most `k` items: the `k` biggest values seen so far.

1. While the heap has fewer than `k` items, push every value.
2. After that, compare each new value with `heap[0]`, the smallest of our top `k`:
   - if the new value is bigger, it belongs in the top `k`: replace the smallest (`heapreplace`),
   - otherwise ignore it.
3. At the end, the heap holds the `k` biggest values, and the smallest of them (`heap[0]`) is the `k`-th biggest.

## Walk through an example

`[3, 2, 1, 5, 6, 4]`, k = 2

| x | heap (top 2) |
| --- | --- |
| 3 | [3] |
| 2 | [2, 3] |
| 1 | 1 < 2, ignore |
| 5 | replace 2 → [3, 5] |
| 6 | replace 3 → [5, 6] |
| 4 | 4 < 5, ignore |

Answer: `heap[0]` = **5**.

## Other approaches

- `heapq.nlargest(k, numbers)[-1]` does the same in one line.
- **Quickselect** (the partition step of quicksort) finds it in O(n) on average.

## Common mistakes

- Using a **max**-heap of everything and popping k times: works, but keeps all n values.
- Removing duplicates (the task counts repeats).

## Full solution

```python
import heapq


def kth_biggest(numbers, k):
    heap = []
    for x in numbers:
        if len(heap) < k:
            heapq.heappush(heap, x)
        elif x > heap[0]:
            heapq.heapreplace(heap, x)
    return heap[0]
```

## How fast is it?

- **Time:** O(n log k).
- **Extra memory:** O(k) for the heap.
