## What the problem asks

Among all lines through two or more of the points, find the one that passes through the most points.

## The idea: fix one point, group the others by direction

Every line through point `A` is fixed by its **direction**. For a fixed `A`, look at every later point `B` and compute the direction from `A` to `B`. Points with the **same direction** are on the same line through `A`. Count them in a dictionary; the biggest group plus `A` itself (and any copies of `A`) is the best line through `A`.

Doing this for every `A` covers every line.

## Storing a direction exactly

The slope `dy / dx` as a float can round badly (and `dx = 0` divides by zero). Instead store the direction as a **reduced fraction**:

1. Divide `dx` and `dy` by their greatest common divisor, so `(2, 4)` and `(1, 2)` become the same.
2. Fix the sign so `(−1, −2)` and `(1, 2)` are the same: make `dx` positive (or, if `dx` is 0, make `dy` positive).

## Duplicates

Points at exactly the same spot as `A` lie on **every** line through `A`. Count them separately (`same`) and add them to the best group.

## Walk through an example

With `A = (1, 1)` in the second example: directions to `(3, 2)` and `(5, 3)` are both `(2, 1)`; to `(2, 3)` and... `(1, 4)` is `(0, 1)`; `(4, 1)` is `(1, 0)`. The best line through `(1, 1)` has 3 points. Checking other starting points finds the line `x + y = 5` with `(3, 2), (4, 1), (2, 3), (1, 4)`: **4** points.

## Common mistakes

- Float slopes like `0.1 + 0.2` vs `0.3`.
- Forgetting vertical lines (`dx = 0`).
- Forgetting duplicate points, or counting them twice.

## Full solution

```python
from math import gcd


def most_on_a_line(points):
    n = len(points)
    if n <= 2:
        return n
    best = 0
    for i in range(n):
        slopes = {}
        same = 1
        top = 0
        x1, y1 = points[i]
        for j in range(i + 1, n):
            dx = points[j][0] - x1
            dy = points[j][1] - y1
            if dx == 0 and dy == 0:
                same += 1
                continue
            g = gcd(dx, dy)
            dx, dy = dx // g, dy // g
            if dx < 0 or (dx == 0 and dy < 0):
                dx, dy = -dx, -dy
            slopes[(dx, dy)] = slopes.get((dx, dy), 0) + 1
            top = max(top, slopes[(dx, dy)])
        best = max(best, top + same)
    return best
```

## How fast is it?

- **Time:** O(n²) pairs (plus small gcd costs).
- **Extra memory:** O(n) for the direction counts.
