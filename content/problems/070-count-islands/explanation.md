## What the problem asks

Count connected groups of `"1"` cells, where "connected" means sharing an edge.

## The idea: flood fill

Scan the map cell by cell. When you find land that you have not visited yet, you have found a **new island**:

1. Add 1 to the count.
2. "Flood" the whole island: visit every land cell connected to it and mark it as seen, so it is not counted again.

The flood uses a stack (depth-first search): start with the first cell; repeatedly take a cell off the stack and push its unvisited land neighbours.

We use an explicit stack instead of recursion because a big island could make recursion too deep for Python.

## Walk through an example

```
1 1 0 0
1 0 0 1
0 0 1 1
```

- (0,0) is new land → island 1. Flood: (0,0), (0,1), (1,0).
- (0,1), (1,0) already seen.
- (1,3) is new land → island 2. Flood: (1,3), (2,3), (2,2).
- Everything else is water or seen → **2**.

## Common mistakes

- Counting diagonal neighbours as connected.
- Marking cells as seen when you **pop** them instead of when you **push** them: the same cell can then be pushed many times.
- Reading outside the grid: always check `0 <= ny < rows and 0 <= nx < cols`.

## Full solution

```python
def count_islands(grid):
    if not grid:
        return 0
    rows, cols = len(grid), len(grid[0])
    seen = [[False] * cols for _ in range(rows)]
    islands = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1" and not seen[r][c]:
                islands += 1
                stack = [(r, c)]
                seen[r][c] = True
                while stack:
                    y, x = stack.pop()
                    for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                        if 0 <= ny < rows and 0 <= nx < cols and grid[ny][nx] == "1" and not seen[ny][nx]:
                            seen[ny][nx] = True
                            stack.append((ny, nx))
    return islands
```

## How fast is it?

- **Time:** O(R × C): every cell is visited a constant number of times.
- **Extra memory:** O(R × C) for the seen marks and the stack.
