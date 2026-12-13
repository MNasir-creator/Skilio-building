`points` is a list of `[x, y]` positions with whole-number coordinates. Points can repeat (the same position listed twice counts twice).

Write `most_on_a_line(points)` that returns the largest number of points that lie on **one straight line**.

Avoid floating-point slopes: they can make two equal slopes look different.

**Example**

```python
most_on_a_line([[1, 1], [2, 2], [3, 3]])                          # 3
most_on_a_line([[1, 1], [3, 2], [5, 3], [4, 1], [2, 3], [1, 4]])  # 4
```
