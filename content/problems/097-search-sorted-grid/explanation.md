## What the problem asks

Find a value in a grid that is sorted both ways, faster than looking at every cell.

## The idea: start at the top-right corner

The top-right cell is special: everything to its **left** is smaller, everything **below** it is bigger. So it acts like a decision point:

- If it equals the target, done.
- If it is **bigger** than the target, the whole column below it is even bigger, so the target cannot be in this column: move **left**.
- If it is **smaller**, the whole row to its left is even smaller, so the target cannot be in this row: move **down**.

Each step removes a whole row or a whole column, so it takes at most `rows + columns` steps.

(The bottom-left corner works the same way with the directions swapped. The top-left corner does **not** work: both directions get bigger there.)

## Walk through an example

Target 5 in the example grid:

| at | value | move |
| --- | --- | --- |
| (0, 3) | 11 | 11 > 5 → left |
| (0, 2) | 7 | 7 > 5 → left |
| (0, 1) | 4 | 4 < 5 → down |
| (1, 1) | 5 | found |

## Common mistakes

- Binary searching each row: correct, but O(rows × log columns).
- Flattening the grid and binary searching: the flattened list is **not** sorted in this kind of grid (unlike grids where each row starts after the previous one ends).

## Full solution

```python
def grid_contains(grid, target):
    if not grid or not grid[0]:
        return False
    r, c = 0, len(grid[0]) - 1
    while r < len(grid) and c >= 0:
        value = grid[r][c]
        if value == target:
            return True
        if value > target:
            c -= 1
        else:
            r += 1
    return False
```

## How fast is it?

- **Time:** O(rows + columns).
- **Extra memory:** O(1).
