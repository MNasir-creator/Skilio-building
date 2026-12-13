A city has `n` places numbered `0` to `n - 1`. Each road `[a, b, cost]` is **one-way** from `a` to `b`. Costs are positive.

Write `cheapest_route(n, roads)` that returns the lowest total cost to travel from place `0` to place `n - 1`, or `-1` if it cannot be reached. Cities can have 2,000 places and 4,000 roads.

**Example**

```python
cheapest_route(4, [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 5]])
# 4   (0 → 2 → 1 → 3 costs 1 + 2 + 1)
```
