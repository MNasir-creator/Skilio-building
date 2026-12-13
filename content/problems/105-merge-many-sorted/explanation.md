## What the problem asks

Combine `k` sorted lists into one sorted list.

## Ways that work but are slower

- Put everything in one list and sort: O(N log N) for N items in total. It ignores that the lists are sorted.
- Merge list 1 with list 2, the result with list 3, and so on: early items are copied again and again, O(N × k) in the worst case.

## The idea: a heap of the current front items

At any moment, the next smallest item overall is the **front** of one of the lists. Keep the fronts in a min-heap:

1. Put the first item of every non-empty list in the heap, as `(value, list number, position)`.
2. Pop the smallest. Add it to the result.
3. Push the **next** item from the same list (if there is one).
4. Repeat until the heap is empty.

The heap never holds more than `k` items, so each step is O(log k).

The list number `i` in the tuple also breaks ties: if two values are equal, Python compares `i` next, so it never tries to compare anything strange.

## Walk through an example

`[[1, 4, 5], [1, 3, 4], [2, 6]]`

| heap | pop | push | result |
| --- | --- | --- | --- |
| (1,0) (1,1) (2,2) | 1 from list 0 | 4 | [1] |
| (1,1) (2,2) (4,0) | 1 from list 1 | 3 | [1, 1] |
| (2,2) (3,1) (4,0) | 2 from list 2 | 6 | [1, 1, 2] |
| ... | | | [1, 1, 2, 3, 4, 4, 5, 6] |

## Common mistakes

- Pushing whole lists into the heap.
- Forgetting empty lists.

**Tip:** `heapq.merge(*lists)` does exactly this in the standard library.

## Full solution

```python
import heapq


def merge_many(lists):
    heap = [(lst[0], i, 0) for i, lst in enumerate(lists) if lst]
    heapq.heapify(heap)
    merged = []
    while heap:
        value, i, j = heapq.heappop(heap)
        merged.append(value)
        if j + 1 < len(lists[i]):
            heapq.heappush(heap, (lists[i][j + 1], i, j + 1))
    return merged
```

## How fast is it?

- **Time:** O(N log k) for N items in k lists.
- **Extra memory:** O(k) for the heap (plus the output).
