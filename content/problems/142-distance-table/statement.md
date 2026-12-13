`a` is a list of `m` points and `b` a list of `n` points; every point is a list of `d` coordinates (`d` is the same for all points). Write `distance_table(a, b)` that returns an `m × n` table (list of lists of floats) where cell `[i][j]` is the straight-line (Euclidean) distance between `a[i]` and `b[j]`.

Use NumPy **without Python loops**. Both lists have at least one point. Answers within `0.000001` count as correct.

**Example**

```python
distance_table([[0, 0], [3, 4]], [[0, 0], [6, 8], [3, 0]])
# [[0.0, 10.0, 3.0],
#  [5.0, 5.0, 4.0]]
```
