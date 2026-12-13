## What the problem asks

Add the two diagonals of a square grid, without counting the middle cell twice.

## The idea

In row `i`:

- the main diagonal cell is at column `i`,
- the other diagonal cell is at column `n - 1 - i`.

Add both for every row. When `n` is odd, the two diagonals cross in the centre `(n // 2, n // 2)`, so that cell was added twice; subtract it once.

## Walk through an example

3 × 3 grid `1..9`:

| row | main | other |
| --- | --- | --- |
| 0 | 1 | 3 |
| 1 | 5 | 5 |
| 2 | 9 | 7 |

Sum = 30, centre 5 counted twice → 30 − 5 = **25**.

## Common mistakes

- Using column `n - i` (off by one, and an index error on row 0).
- Subtracting the centre for **even** sizes, where the diagonals never share a cell.

## Full solution

```python
def diagonal_sum(grid):
    n = len(grid)
    total = 0
    for i in range(n):
        total += grid[i][i]
        total += grid[i][n - 1 - i]
    if n % 2 == 1:
        total -= grid[n // 2][n // 2]
    return total
```

## How fast is it?

- **Time:** O(n) for an n × n grid.
- **Extra memory:** O(1).
