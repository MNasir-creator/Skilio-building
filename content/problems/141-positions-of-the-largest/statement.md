Write `top_positions(values, k)` that returns a list with the **positions** (indexes) of the `k` largest numbers in `values`, ordered from the largest value to the smallest. When two values are equal, the **smaller position comes first**.

`0 <= k <= len(values)`. Use NumPy. Lists can have 200,000 numbers.

**Example**

```python
top_positions([10, 50, 20, 50, 5], 3)  # [1, 3, 2]
top_positions([3, 1, 2], 0)            # []
```
