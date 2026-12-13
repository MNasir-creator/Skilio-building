Houses stand in a row and `values[i]` is how much you can collect at house `i`. The alarm goes off if you visit **two neighbouring houses**.

Write `best_collection(values)` that returns the largest total you can collect without visiting two neighbours.

**Example**

```python
best_collection([1, 2, 3, 1])     # 4   (houses 0 and 2)
best_collection([2, 7, 9, 3, 1])  # 12  (houses 0, 2 and 4)
```
