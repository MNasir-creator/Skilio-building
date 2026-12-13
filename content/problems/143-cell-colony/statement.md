`board` is a grid of `0` (empty) and `1` (living cell). In each step, every cell counts its **8 neighbours** (including diagonals). Cells outside the board count as empty. Then, all at the same time:

- a living cell with **2 or 3** living neighbours stays alive, otherwise it dies;
- an empty cell with **exactly 3** living neighbours becomes alive.

Write `colony_after(board, steps)` that returns the board after `steps` steps (list of lists of ints). Boards can be 120 × 120 and `steps` up to 100, so use NumPy instead of looping over every cell in Python.

**Example**

```python
colony_after([[0, 1, 0],
              [0, 1, 0],
              [0, 1, 0]], 1)
# [[0, 0, 0],
#  [1, 1, 1],
#  [0, 0, 0]]
```
