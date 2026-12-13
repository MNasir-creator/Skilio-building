The `m × n` multiplication table has the value `row × column` in each cell (rows `1..m`, columns `1..n`). Write `kth_in_table(m, n, k)` that returns the `k`-th smallest value in it (counting repeated values separately). `m` and `n` can be up to 30,000, so the table is too big to build.

**Example**

```python
kth_in_table(3, 3, 5)  # 3   (sorted: 1, 2, 2, 3, 3, 4, 6, 6, 9)
kth_in_table(2, 3, 6)  # 6
```
