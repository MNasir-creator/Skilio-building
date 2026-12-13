## What the problem asks

Walk around the outside of the grid clockwise, then around the next ring inside, until every cell has been listed.

## The idea: four shrinking walls

Keep four borders: `top`, `bottom`, `left`, `right`. Each round walks one ring:

1. **Top row**, left → right.
2. **Right column**, top + 1 → bottom.
3. **Bottom row**, right − 1 → left, but only if the ring has more than one row (`top < bottom`), otherwise we would list that row twice.
4. **Left column**, bottom − 1 → top + 1, but only if the ring has more than one column (`left < right`).

Then move every border one step inwards and repeat while `top <= bottom` and `left <= right`.

## Walk through an example

3 × 3 grid `1..9`:

- Ring 1: top `1 2 3`, right `6 9`, bottom `8 7`, left `4`.
- Ring 2 (just the centre): top `5`; the other three steps are skipped by the checks.

Result: `[1, 2, 3, 6, 9, 8, 7, 4, 5]`.

## Common mistakes

- Listing the middle row or column twice in grids like 3 × 5 (the two `if` checks prevent it).
- Getting the `range` ends off by one, which repeats corner cells.
- Assuming the grid is square.

## Full solution

```python
def spiral(grid):
    result = []
    if not grid:
        return result
    top, bottom = 0, len(grid) - 1
    left, right = 0, len(grid[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            result.append(grid[top][c])
        for r in range(top + 1, bottom + 1):
            result.append(grid[r][right])
        if top < bottom:
            for c in range(right - 1, left - 1, -1):
                result.append(grid[bottom][c])
        if left < right:
            for r in range(bottom - 1, top, -1):
                result.append(grid[r][left])
        top, bottom, left, right = top + 1, bottom - 1, left + 1, right - 1
    return result
```

## How fast is it?

- **Time:** O(R × C): every cell is listed once.
- **Extra memory:** O(1) besides the output.
