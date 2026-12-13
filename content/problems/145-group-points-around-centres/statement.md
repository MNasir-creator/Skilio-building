You get `points` (a list of `n` points, each a list of `d` numbers) and starting `centres` (a list of `k` points). Repeat these two steps:

1. **Assign:** give every point to its **nearest centre** (smallest squared Euclidean distance; if two centres are equally near, the one that comes **first** in the list wins).
2. **Move:** move every centre to the **average** of the points assigned to it. A centre with no points stays where it is.

Stop when a round does not change any centre, or after `max_rounds` rounds, whichever comes first. Write `settle_centres(points, centres, max_rounds)` that returns the final centres as a list of lists of floats (in the original order).

This is the k-means algorithm used to find groups in data. Use NumPy without Python loops over the points. Answers within `0.000001` count as correct.

**Example**

```python
settle_centres([[1, 1], [1, 2], [8, 8], [9, 8]], [[0, 0], [10, 10]], 10)
# [[1.0, 1.5], [8.5, 8.0]]
```
