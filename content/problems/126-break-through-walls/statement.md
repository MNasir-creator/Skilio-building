In `grid`, `0` is an open cell and `1` is a wall. You start at the top-left cell and want to reach the bottom-right cell. Each step goes up, down, left or right. You may **break through at most `k` walls** (step into a wall cell).

Write `shortest_with_breaks(grid, k)` that returns the fewest steps, or `-1` if it is impossible. The start and the goal are always open. Grids are up to 40 × 40.

**Example**

```python
grid = [[0, 0, 0],
        [1, 1, 0],
        [0, 0, 0],
        [0, 1, 1],
        [0, 0, 0]]
shortest_with_breaks(grid, 1)  # 6
shortest_with_breaks(grid, 0)  # 10
```
