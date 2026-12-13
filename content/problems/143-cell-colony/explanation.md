## What the problem asks

Run a cellular automaton: every cell's future depends on how many of its 8 neighbours are alive. A Python loop over 120 × 120 cells × 8 neighbours × 100 steps is about 11 million operations, which is slow. NumPy can update the whole board in a few array operations per step.

## Counting all neighbours at once with shifted views

1. **Pad** the board with a border of zeros: `np.pad(grid, 1)`. Now every real cell has 8 positions around it, and the outside counts as empty.
2. For each of the 8 directions `(dr, dc)`, take the slice of the padded board **shifted** by that direction. It has the same shape as the board, and at position `(r, c)` it holds the neighbour in that direction.
3. Add the 8 shifted slices: the result holds every cell's neighbour count.

## Applying the rules with boolean masks

```python
(neighbours == 3) | ((grid == 1) & (neighbours == 2))
```

- A cell is alive next step if it has exactly 3 neighbours (birth **or** survival),
- or if it is alive now and has exactly 2 neighbours (survival).

`|` and `&` work element by element on boolean arrays. (Use `|`/`&`, not `or`/`and`, and keep the brackets: `&` binds more tightly than `==`.)

All cells are updated **at the same time** because we build a new array from the old one.

## Walk through an example

The vertical bar of three cells: the middle cell has 2 neighbours (survives); the cells left and right of the middle have 3 neighbours (born); the top and bottom cells have 1 (die). The result is a horizontal bar, and the next step turns it back.

## Common mistakes

- Updating the board in place while counting (later cells see already-changed neighbours).
- Wrapping around the edges with `np.roll` (this task says outside cells are empty).
- Using Python's `and`/`or` on arrays (raises "truth value of an array is ambiguous").

## Full solution

```python
import numpy as np


def colony_after(board, steps):
    grid = np.asarray(board, dtype=np.int8)
    rows, cols = grid.shape
    for _ in range(steps):
        padded = np.pad(grid, 1)
        neighbours = sum(
            padded[1 + dr:1 + dr + rows, 1 + dc:1 + dc + cols]
            for dr in (-1, 0, 1)
            for dc in (-1, 0, 1)
            if (dr, dc) != (0, 0)
        )
        grid = ((neighbours == 3) | ((grid == 1) & (neighbours == 2))).astype(np.int8)
    return grid.astype(int).tolist()
```

## How fast is it?

- **Time:** O(steps × R × C), with all the work done inside NumPy.
- **Extra memory:** O(R × C).
