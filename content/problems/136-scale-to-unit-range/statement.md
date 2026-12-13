Write `scale_to_unit(values)` that returns a **list of floats** where each value is rescaled with

`(value - smallest) / (largest - smallest)`

so the smallest value becomes `0.0` and the largest `1.0`. This is called min–max scaling, and it is a common first step before training a model.

- If all values are equal (including a single value), return a list of `0.0`.
- An empty list gives `[]`.
- Use NumPy (`import numpy as np`) and avoid Python loops. Answers within `0.000001` count as correct.

**Example**

```python
scale_to_unit([10, 20, 15, 30])  # [0.0, 0.5, 0.25, 1.0]
scale_to_unit([4, 4])            # [0.0, 0.0]
```
