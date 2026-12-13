A list of heights is a *mountain* if:

- it has at least 3 items,
- it goes **strictly up** to a single peak, and then **strictly down**,
- the peak is not the first or the last item.

Write `is_mountain(heights)` that returns `True` or `False`.

**Example**

```python
is_mountain([0, 3, 2, 1])  # True
is_mountain([3, 5, 5])     # False  (flat at the top)
is_mountain([1, 2, 3])     # False  (never goes down)
```
