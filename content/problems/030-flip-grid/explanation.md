## What the problem asks

A grid with `R` rows and `C` columns becomes a grid with `C` rows and `R` columns. The first **column** of the old grid is the first **row** of the new one.

## The idea

For each column number `c`, build a new row by collecting `grid[r][c]` from every row `r`:

```python
[[grid[r][c] for r in range(rows)] for c in range(cols)]
```

The outer list goes over columns (new rows), the inner list goes down the rows.

## Walk through an example

`[[1, 2, 3], [4, 5, 6]]` has 2 rows and 3 columns.

- c = 0 → `[grid[0][0], grid[1][0]]` = `[1, 4]`
- c = 1 → `[2, 5]`
- c = 2 → `[3, 6]`

## A Python shortcut

`zip(*grid)` takes the first item of each row, then the second, and so on, so `[list(col) for col in zip(*grid)]` is a transpose in one line.

## Common mistakes

- Mixing up the loops and getting `[[1, 2, 3], [4, 5, 6]]` back.
- Assuming the grid is square: `range(len(grid))` for both loops fails on 2 × 3 grids.
- Returning tuples (from `zip`) instead of lists.

## Full solution

```python
def transpose(grid):
    if not grid:
        return []
    rows, cols = len(grid), len(grid[0])
    return [[grid[r][c] for r in range(rows)] for c in range(cols)]
```

## How fast is it?

- **Time:** O(R × C): every cell is copied once.
- **Extra memory:** O(R × C) for the new grid.
