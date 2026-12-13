## What the problem asks

Find the largest number of meetings happening **at the same time**; that is how many rooms you need.

## The idea: rooms as a heap of end times

Process meetings in order of start time. Keep a min-heap of the **end times** of rooms in use, so `ends[0]` is the room that frees up first.

For each meeting:

- If the earliest-ending room is free by now (`ends[0] <= start`), reuse it: replace its end time with this meeting's end.
- Otherwise every room is busy: open a new room (push the end time).

The heap size at the end is the number of rooms ever needed.

## Walk through an example

`[[0, 30], [5, 10], [15, 20]]` (already sorted by start)

| meeting | ends before | action | ends after |
| --- | --- | --- | --- |
| [0, 30] | [] | new room | [30] |
| [5, 10] | [30] | 30 > 5, new room | [10, 30] |
| [15, 20] | [10, 30] | 10 ≤ 15, reuse | [20, 30] |

Answer: **2**.

## Another neat way: a sweep over events

Turn every meeting into two events: `+1` at its start and `−1` at its end. Sort the events (ends before starts at the same time, which sorting `(time, -1)` before `(time, +1)` does) and track the running total. The highest total is the answer.

## Common mistakes

- Treating a meeting that ends at 10 and one that starts at 10 as clashing (`<` instead of `<=`).
- Not sorting by start time first.

## Full solution

```python
import heapq


def rooms_needed(meetings):
    ends = []
    for start, end in sorted(meetings):
        if ends and ends[0] <= start:
            heapq.heapreplace(ends, end)
        else:
            heapq.heappush(ends, end)
    return len(ends)
```

## How fast is it?

- **Time:** O(n log n).
- **Extra memory:** O(n) for the heap.
