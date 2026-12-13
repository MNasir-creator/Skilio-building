## What the problem asks

Mould spreads in waves, one step per minute, from **all** mouldy fruit at the same time. We need the minute when the last fresh fruit turns mouldy.

## The idea: breadth-first search from many starting points

Breadth-first search (BFS) explores a grid in "rings": first all cells 1 step away, then 2 steps, and so on. That is exactly how the mould spreads.

1. Put **every** mouldy fruit in a queue at the start (this is called multi-source BFS) and count the fresh fruit.
2. Each minute, process exactly the cells that are in the queue right now (one "ring"): for each, spoil its fresh neighbours and add them to the queue.
3. Stop when the queue is empty or no fresh fruit is left.
4. If fresh fruit is still left, it was unreachable → `-1`.

`for _ in range(len(queue))` processes only the current ring, because `len(queue)` is read once before the loop adds new cells.

## Walk through an example

```
2 1 1      minute 1: (0,1) and (1,0) spoil
1 1 0      minute 2: (0,2) and (1,1) spoil
0 1 1      minute 3: (2,1) spoils
           minute 4: (2,2) spoils → no fresh fruit left → 4
```

## Common mistakes

- Running a separate search from each mouldy fruit one after the other: it gives wrong times and is slow.
- Counting a final "empty" minute after the last fruit spoils (the loop condition `while queue and fresh` avoids that).
- Changing the input grid; we work on a copy.

## Full solution

```python
from collections import deque


def minutes_to_spoil(crate):
    rows = len(crate)
    cols = len(crate[0]) if rows else 0
    grid = [row[:] for row in crate]
    queue = deque()
    fresh = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 2:
                queue.append((r, c))
            elif grid[r][c] == 1:
                fresh += 1
    minutes = 0
    while queue and fresh:
        minutes += 1
        for _ in range(len(queue)):
            r, c = queue.popleft()
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    queue.append((nr, nc))
    return minutes if fresh == 0 else -1
```

## How fast is it?

- **Time:** O(R × C).
- **Extra memory:** O(R × C) for the queue and the copy.
