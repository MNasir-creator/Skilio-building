## What the problem asks

Find the longest strictly increasing walk through neighbouring cells.

## Why this is easier than it looks

Because every step goes to a **strictly larger** number, a path can never come back to a cell: there are no loops. That means we can compute, for every cell, "the longest climb that **starts** here" without worrying about cycles.

## Option 1: memoised depth-first search

`climb(r, c) = 1 + max(climb(neighbour))` over neighbours with a larger number (or just 1 if there are none). Remember each answer (`lru_cache`) so each cell is solved once. On big grids the recursion can get very deep in Python, so the next option is safer.

## Option 2 (used below): process cells from the highest number down

The longest climb from a cell only depends on cells with **larger** numbers. So if we handle cells in **decreasing** order of their number, all the neighbours we need are already finished:

1. Sort all cells by value.
2. Go from the largest to the smallest. For each cell, its climb length is 1 + the best length of a larger neighbour.
3. The answer is the largest length found.

## Walk through an example

```
9 9 4
6 6 8
2 1 1
```

Work from the largest numbers down:

- The two 9s and the 8 have no larger neighbour → length 1.
- 6 (row 1, left) → 9 → length 2. 6 (row 1, middle) → 9 → length 2. 4 → 8 → length 2.
- 2 → 6 → length 3.
- 1 (row 2, middle) → 2 → length 4. The other 1 → 8 → length 2.

The longest climb is `1 → 2 → 6 → 9`: **4** cells.

## Common mistakes

- Running a fresh search from every cell without remembering results: exponential time.
- Allowing equal values (`>=`), which creates loops.

## Full solution

```python
def longest_climb(grid):
    if not grid or not grid[0]:
        return 0
    rows, cols = len(grid), len(grid[0])
    cells = sorted((grid[r][c], r, c) for r in range(rows) for c in range(cols))
    length = [[1] * cols for _ in range(rows)]
    best = 0
    for value, r, c in reversed(cells):
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] > value:
                length[r][c] = max(length[r][c], length[nr][nc] + 1)
        best = max(best, length[r][c])
    return best
```

## How fast is it?

- **Time:** O(R × C × log(R × C)) for sorting; the sweep itself is O(R × C).
- **Extra memory:** O(R × C).
