Write a function `moving_average(values, window)` that returns the moving average of `values` as a **list of floats**.

Each output number is the mean of `window` consecutive values. For `n` values the result has `n - window + 1` numbers.

- If `window` is larger than the number of values, return `[]`.
- `window` is always at least 1.
- Use NumPy (`import numpy as np`). Answers within `0.000001` count as correct.

**Example**

```python
moving_average([1, 2, 3, 4, 5], 2)   # [1.5, 2.5, 3.5, 4.5]
moving_average([10, 20], 3)          # []
```
