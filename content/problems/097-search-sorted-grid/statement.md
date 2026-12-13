In `grid`, every row is sorted from left to right and every column is sorted from top to bottom.

Write `grid_contains(grid, target)` that returns `True` if `target` is in the grid. Aim for O(rows + columns) steps.

**Example**

```python
grid = [[1,  4,  7, 11],
        [2,  5,  8, 12],
        [3,  6,  9, 16],
        [10, 13, 14, 17]]
grid_contains(grid, 5)   # True
grid_contains(grid, 15)  # False
```
