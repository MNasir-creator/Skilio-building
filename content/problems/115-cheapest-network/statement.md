There are `n` towns. Each possible cable `[a, b, cost]` would connect towns `a` and `b` (both ways). Write `cheapest_network(n, cables)` that returns the lowest total cost of a set of cables that connects **all** towns (directly or through other towns). If that is impossible, return `-1`.

**Example**

```python
cheapest_network(4, [[0, 1, 1], [1, 2, 4], [0, 2, 3], [2, 3, 2]])  # 6
cheapest_network(3, [[0, 1, 5]])                                    # -1
```
