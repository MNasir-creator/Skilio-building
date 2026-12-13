## What the problem asks

Keep as many events as possible with no overlaps. The number removed is "all events − events kept".

## The greedy idea: always keep the event that ends first

Sort events by their **end** time. Walk through them and keep an event whenever it starts at or after the end of the last kept event.

**Why does "ends first" work?** Among all events you could keep next, the one that finishes earliest leaves the **most room** for later events. Choosing any other event can never let you keep more. (This is the classic *activity selection* problem.)

## Walk through an example

`[[1, 2], [2, 3], [3, 4], [1, 3]]` sorted by end: `[1, 2], [2, 3], [1, 3], [3, 4]`

| event | last end | keep? |
| --- | --- | --- |
| [1, 2] | – | yes (end 2) |
| [2, 3] | 2 | yes (end 3) |
| [1, 3] | 3 | no (starts at 1 < 3) |
| [3, 4] | 3 | yes (end 4) |

Kept 3 of 4 → remove **1**.

## Common mistakes

- Sorting by **start** time and keeping greedily: a long event that starts early can block many short ones.
- Treating touching events (`[1, 2]` and `[2, 3]`) as overlapping.

## Full solution

```python
def fewest_removals(events):
    kept = 0
    last_end = None
    for start, end in sorted(events, key=lambda e: e[1]):
        if last_end is None or start >= last_end:
            kept += 1
            last_end = end
    return len(events) - kept
```

## How fast is it?

- **Time:** O(n log n) for sorting.
- **Extra memory:** O(n) for the sorted copy.
