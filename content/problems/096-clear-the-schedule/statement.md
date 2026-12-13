Each event is `[start, end]`. Two events overlap if one starts **before** the other ends (`[1, 2]` and `[2, 3]` do **not** overlap).

Write `fewest_removals(events)` that returns the smallest number of events to remove so that the remaining events do not overlap.

**Example**

```python
fewest_removals([[1, 2], [2, 3], [3, 4], [1, 3]])  # 1   (remove [1, 3])
fewest_removals([[1, 2], [1, 2], [1, 2]])          # 2
```
