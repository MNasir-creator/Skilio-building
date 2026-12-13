`flights` holds one-way flights `[from, to, price]` between `n` cities. Write `cheapest_with_stops(n, flights, src, dst, k)` that returns the cheapest price from `src` to `dst` using **at most `k` stops** in between (so at most `k + 1` flights). Return `-1` if there is no such route.

**Example**

```python
flights = [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]]
cheapest_with_stops(4, flights, 0, 3, 1)  # 700   (0 → 1 → 3)
cheapest_with_stops(4, flights, 0, 3, 2)  # 400   (0 → 1 → 2 → 3)
```
