`grid` is a map made of `"1"` (land) and `"0"` (water). Land cells that touch **up, down, left or right** belong to the same island (diagonals do not count).

Write `count_islands(grid)` that returns the number of islands.

**Example**

```python
count_islands([
  ["1", "1", "0", "0"],
  ["1", "0", "0", "1"],
  ["0", "0", "1", "1"],
])  # 2
```
