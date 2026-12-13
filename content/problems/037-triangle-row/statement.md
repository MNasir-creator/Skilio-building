Pascal's triangle starts with `[1]`. Each next row starts and ends with 1, and every other number is the sum of the two numbers just above it:

```
row 0:        1
row 1:       1 1
row 2:      1 2 1
row 3:     1 3 3 1
row 4:    1 4 6 4 1
```

Write `triangle_row(k)` that returns row `k` as a list (`k` starts at 0).

**Example**

```python
triangle_row(3)  # [1, 3, 3, 1]
triangle_row(0)  # [1]
```
