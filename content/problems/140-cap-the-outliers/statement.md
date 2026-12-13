Write `cap_outliers(values, limit)` that returns a **list of floats** where extreme values are pulled back:

1. Compute the mean `m` and the **population** standard deviation `s` of `values` (NumPy's default `np.std`).
2. Every value below `m - limit * s` becomes exactly `m - limit * s`; every value above `m + limit * s` becomes exactly `m + limit * s`. Other values stay as they are.

This is called *capping* or *winsorising*: it limits the effect of a few strange values without deleting any rows. `values` has at least one number and `limit` is a positive number. Use NumPy without Python loops. Answers within `0.000001` count as correct.

**Example**

```python
cap_outliers([1, 2, 3, 4, 100], 1)
# [1.0, 2.0, 3.0, 4.0, 61.01281840626232]   (only 100 is above the upper limit)
cap_outliers([5, 5, 5], 2)
# [5.0, 5.0, 5.0]
```
