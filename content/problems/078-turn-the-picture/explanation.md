## What the problem asks

After a clockwise turn, the **left column** (read from bottom to top) becomes the **top row**.

## The idea: transpose, then mirror

A clockwise rotation is the same as two simple steps:

1. **Transpose**: swap `grid[r][c]` with `grid[c][r]` (rows become columns). Only swap above the diagonal (`c > r`), otherwise each pair is swapped twice and nothing changes.
2. **Reverse every row** (mirror left to right).

Both steps work in place.

## Walk through an example

```
1 2 3      transpose      1 4 7      reverse rows     7 4 1
4 5 6     ----------->    2 5 8     ------------->    8 5 2
7 8 9                     3 6 9                       9 6 3
```

## Useful variations

- Counter-clockwise: transpose, then reverse the **order of the rows** (or reverse rows first, then transpose).
- 180 degrees: reverse each row and reverse the order of rows.
- Not in place: `[list(r) for r in zip(*grid[::-1])]`.

## Common mistakes

- Swapping across the whole grid during the transpose (every pair swapped twice → no change).
- Reversing the row order instead of each row (that gives a counter-clockwise turn after a transpose).

## Full solution

```python
def turn_clockwise(grid):
    n = len(grid)
    for r in range(n):
        for c in range(r + 1, n):
            grid[r][c], grid[c][r] = grid[c][r], grid[r][c]
    for row in grid:
        row.reverse()
    return grid
```

## How fast is it?

- **Time:** O(n²).
- **Extra memory:** O(1) extra (in place).
