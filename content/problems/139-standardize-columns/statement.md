`rows` is a table of numbers (a list of equal-length lists, at least one row). Write `standardize(rows)` that returns a table of the same shape where every **column** is transformed to

`(value - column mean) / column standard deviation`

Use the **population** standard deviation (divide by the number of rows, NumPy's default). If a column has a standard deviation of `0`, that whole column becomes `0.0`.

Return a list of lists of floats. Use NumPy without Python loops. Answers within `0.000001` count as correct.

**Example**

```python
standardize([[1, 10],
             [3, 10],
             [5, 10]])
# [[-1.224744871391589, 0.0],
#  [0.0, 0.0],
#  [1.224744871391589, 0.0]]
```
