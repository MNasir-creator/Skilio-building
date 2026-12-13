## What the problem asks

Shortest path in a grid, but walls are not completely blocked: you have a budget of `k` breaks.

## Why plain BFS on cells is not enough

BFS on a normal grid remembers "have I been in this cell?". Here, arriving at a cell with **3 breaks left** is better than arriving with **1 break left**, even if the second arrival was earlier. So the **state** is `(row, column, breaks left)`, not just the cell.

## The idea: BFS over states

BFS still gives the fewest steps, because every step costs exactly 1. From state `(r, c, left)`, a neighbour costs one break if it is a wall:

> `rest = left − grid[nr][nc]`

If `rest < 0`, we cannot go there.

## A useful pruning

For each cell keep `best_left[r][c]`: the most breaks we ever had left when we arrived there. BFS reaches cells in order of steps, so a later arrival with **no more** breaks left is never better; skip it. That keeps the work close to `rows × cols × k`.

Also, a path never needs more than `rows + cols − 2` breaks (the straight path down and right has that many cells), so a huge `k` can be cut down to that.

## Walk through an example

In the example with `k = 1`, step down from `(0,0)` into the wall at `(1,0)` (the one break), then `(2,0) → (3,0) → (4,0) → (4,1) → (4,2)` = 6 steps. With `k = 0` you must go around: 10 steps.

## Common mistakes

- A plain `visited` set per cell (ignoring breaks left): it blocks better arrivals and gives wrong answers.
- Using Dijkstra on "breaks used": the question asks for steps, not breaks.
- Forgetting the 1 × 1 grid (0 steps).

## Full solution

```python
from collections import deque


def shortest_with_breaks(grid, k):
    rows, cols = len(grid), len(grid[0])
    if rows == 1 and cols == 1:
        return 0
    k = min(k, rows + cols - 2)
    best_left = [[-1] * cols for _ in range(rows)]
    best_left[0][0] = k
    queue = deque([(0, 0, k)])
    steps = 0
    while queue:
        steps += 1
        for _ in range(len(queue)):
            r, c, left = queue.popleft()
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < rows and 0 <= nc < cols:
                    rest = left - grid[nr][nc]
                    if rest < 0 or rest <= best_left[nr][nc]:
                        continue
                    if nr == rows - 1 and nc == cols - 1:
                        return steps
                    best_left[nr][nc] = rest
                    queue.append((nr, nc, rest))
    return -1
```

## How fast is it?

- **Time:** O(rows × cols × k).
- **Extra memory:** O(rows × cols).
