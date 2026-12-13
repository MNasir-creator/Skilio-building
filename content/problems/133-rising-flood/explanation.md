## What the problem asks

Find the smallest water level `t` at which a path exists from one corner to the other, using only cells with height `<= t`. In other words: among all paths, minimise the **highest cell** on the path.

## Option 1: binary search + flood fill

For a fixed `t`, a flood fill tells us whether the corners are connected. Binary search `t` from 0 to `n² − 1`. That is O(n² log n²), and it is a good answer.

## Option 2 (used below): a Dijkstra-like expansion

Grow the area you can reach, always adding the **lowest** cell on its edge next (a min-heap ordered by height). Keep `level` = the highest cell taken so far. That is the water level needed to reach everything taken so far.

When the bottom-right cell is taken, `level` is the answer: we never took a cell higher than necessary, because a lower edge cell was always available first if one existed.

This is like Dijkstra's algorithm, where a path's "cost" is its **maximum** height instead of the sum.

## Walk through an example

`[[0, 2], [1, 3]]`: take 0 (level 0). Edge: 2, 1 → take 1 (level 1). Edge: 2, 3 → take 2 (level 2). Edge: 3 → take 3 (level **3**), which is the goal.

## Common mistakes

- Plain BFS for the shortest path: the number of steps does not matter here.
- Summing heights instead of taking the maximum.
- Forgetting that the start cell's own height counts.

## Full solution

```python
import heapq


def earliest_escape(grid):
    n = len(grid)
    seen = [[False] * n for _ in range(n)]
    heap = [(grid[0][0], 0, 0)]
    seen[0][0] = True
    level = 0
    while heap:
        height, r, c = heapq.heappop(heap)
        level = max(level, height)
        if r == n - 1 and c == n - 1:
            return level
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < n and 0 <= nc < n and not seen[nr][nc]:
                seen[nr][nc] = True
                heapq.heappush(heap, (grid[nr][nc], nr, nc))
    return level
```

## How fast is it?

- **Time:** O(n² log n).
- **Extra memory:** O(n²).
