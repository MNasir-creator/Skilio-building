A robot starts at the **top-left** of a grid and wants to reach the **bottom-right**. It can only move **right** or **down**. Cells with `1` are rocks and cannot be entered; `0` is free.

Write `count_paths(grid)` that returns the number of different routes. If the start or the end is a rock, the answer is `0`.

**Example**

```python
count_paths([[0, 0, 0],
             [0, 1, 0],
             [0, 0, 0]])   # 2
```
