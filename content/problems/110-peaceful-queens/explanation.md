## What the problem asks

The classic **n-queens** puzzle: count the layouts where no queen can capture another.

## The idea: one queen per row, with backtracking

Two queens can never share a row, so exactly one queen goes in each row. Place them row by row:

1. In row `row`, try every column `c`.
2. Skip columns that are attacked. A square is attacked if:
   - its column is used,
   - its **down-right diagonal** is used: all squares on it have the same `row − col`,
   - its **up-right diagonal** is used: all squares on it have the same `row + col`.
3. Place the queen (mark column and both diagonals), recurse into the next row, then remove it again (backtrack).
4. Reaching `row == n` means all queens are placed: one layout found.

Sets make each "is it attacked?" check O(1).

## Walk through an example (n = 4)

Row 0, col 0 → row 1 can use col 2 or 3 → both lead to dead ends later. Row 0, col 1 → row 1 col 3 → row 2 col 0 → row 3 col 2 ✓. By symmetry there is one more starting at col 2 → total **2**.

## Results to know

| n | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| layouts | 1 | 0 | 0 | 2 | 10 | 4 | 40 | 92 | 352 | 724 |

## Common mistakes

- Checking diagonals with slow loops over the board instead of the `row ± col` trick.
- Forgetting to undo the marks after the recursive call.
- Trying every way to put n queens on n² squares: astronomically slow.

## Full solution

```python
def count_queen_layouts(n):
    cols, down, up = set(), set(), set()

    def place(row):
        if row == n:
            return 1
        total = 0
        for c in range(n):
            if c in cols or row - c in down or row + c in up:
                continue
            cols.add(c)
            down.add(row - c)
            up.add(row + c)
            total += place(row + 1)
            cols.remove(c)
            down.remove(row - c)
            up.remove(row + c)
        return total

    return place(0)
```

## How fast is it?

- **Time:** Exponential, but backtracking prunes most branches; n = 10 takes well under a second.
- **Extra memory:** O(n) for the sets and recursion.
