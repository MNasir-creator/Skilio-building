## What the problem asks

Count routes that only go right or down and never step on a rock.

## The idea: add up the ways from above and from the left

Every route into a cell comes either from the cell **above** or from the cell to the **left**. So:

> ways(cell) = ways(above) + ways(left), and 0 for a rock.

The top-left cell has 1 way (we start there), unless it is a rock.

## Saving memory: one row is enough

When we fill row `r` from left to right in a single list `ways`:

- before updating, `ways[c]` still holds the value from the row **above**,
- `ways[c - 1]` was already updated, so it is the cell to the **left** in the current row.

So `ways[c] += ways[c - 1]` computes "above + left" in place. A rock simply sets `ways[c] = 0`.

## Walk through an example

```
0 0 0
0 1 0
0 0 0
```

| after row | ways |
| --- | --- |
| 0 | [1, 1, 1] |
| 1 | [1, 0, 1] |
| 2 | [1, 1, 2] |

Answer: **2** (around the rock on the left or on the right).

## Common mistakes

- Forgetting that a rock at the start or end makes the answer 0.
- Trying all routes with plain recursion: the number of routes grows exponentially.

## Full solution

```python
def count_paths(grid):
    rows, cols = len(grid), len(grid[0])
    ways = [0] * cols
    ways[0] = 1 if grid[0][0] == 0 else 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 1:
                ways[c] = 0
            elif c > 0:
                ways[c] += ways[c - 1]
    return ways[cols - 1]
```

## How fast is it?

- **Time:** O(R × C).
- **Extra memory:** O(C) for one row.
