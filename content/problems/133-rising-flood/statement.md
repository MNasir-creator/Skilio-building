`grid[r][c]` is the height of the ground at each cell of an `n × n` grid (all heights are different, from `0` to `n² - 1`). Water rises over time: at time `t`, the water level is `t`, and you can stand in or move between neighbouring cells (up, down, left, right) only if **both** heights are at most `t`. Moving takes no time.

Write `earliest_escape(grid)` that returns the earliest time you can get from the top-left cell to the bottom-right cell. Grids can be 50 × 50.

**Example**

```python
earliest_escape([[0, 2], [1, 3]])  # 3
earliest_escape([[0, 1, 2, 3, 4],
                 [24, 23, 22, 21, 5],
                 [12, 13, 14, 15, 16],
                 [11, 17, 18, 19, 20],
                 [10, 9, 8, 7, 6]])   # 16
```
