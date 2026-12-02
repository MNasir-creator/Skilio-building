---
title: Ranges and evenly spaced numbers
summary: Create sequences with arange, linspace and logspace, build grids with meshgrid, and avoid the floating-point traps of non-integer steps.
chapter: Arrays
minutes: 9
quiz:
  - q: "What does `np.arange(2, 10, 3)` give?"
    kind: single
    options: ["[2 5 8]", "[2 5 8 11]", "[3 6 9]"]
    correct: [0]
    explain: "Start at 2, step 3, stop before 10."
  - q: "How many numbers does `np.linspace(0, 1, 5)` return?"
    kind: single
    options: ["4", "5", "6"]
    correct: [1]
    explain: "linspace takes the count, and includes both ends: 0, 0.25, 0.5, 0.75, 1."
  - q: "Why is linspace safer than arange for decimal steps?"
    kind: single
    options: ["It is faster", "You choose the exact count, so rounding errors cannot add or drop an element", "arange does not allow decimals"]
    correct: [1]
    explain: "arange with a step like 0.1 can produce one element more or less than expected."
  - q: "Does `np.arange(5)` include 5?"
    kind: single
    options: ["Yes", "No, it stops before the end value like range"]
    correct: [1]
    explain: "It gives 0, 1, 2, 3, 4."
---
Many calculations start from a sequence of numbers: the days 1 to 30, the hours of a day, 100 points between 0 and 10 for drawing a curve, or a grid of coordinates. Typing them by hand would be silly; NumPy has functions that generate them in one step. The two you will use constantly are `np.arange`, which works like Python's `range`, and `np.linspace`, which divides an interval into a chosen number of points.

## arange: like range, but an array

`np.arange(start, stop, step)` follows the same rules as Python's `range`: it starts at `start`, adds `step` each time, and stops **before** `stop`:

```python
import numpy as np

print(np.arange(5))
print(np.arange(1, 6))
print(np.arange(2, 10, 3))
print(np.arange(10, 0, -2))
```

```text
[0 1 2 3 4]
[1 2 3 4 5]
[2 5 8]
[10  8  6  4  2]
```

With one argument it counts from 0. A negative step counts down.

### Doing maths on a range

Because the result is an array, you can transform it right away. This replaces many small loops:

```python
import numpy as np

days = np.arange(1, 8)
print(days)
print(days ** 2)
print(100 * 1.05 ** days)
print(np.arange(0, 24, 6))
```

```text
[1 2 3 4 5 6 7]
[ 1  4  9 16 25 36 49]
[105.         110.25       115.7625     121.550625   127.62815625
 134.00956406 140.71004227]
[ 0  6 12 18]
```

The third line is a savings balance growing 5% a day for a week, calculated in one expression.

### Decimal steps: a trap

`arange` also accepts decimal steps, but floating-point rounding can make the number of elements surprising:

```python
import numpy as np

print(np.arange(0, 1, 0.25))
print(len(np.arange(1, 1.3, 0.1)))
print(np.arange(1, 1.3, 0.1))
```

```text
[0.   0.25 0.5  0.75]
4
[1.  1.1 1.2 1.3]
```

You might expect `1, 1.1, 1.2`, but rounding makes the last step land just under 1.3, so an extra element appears. Decimal numbers like 0.1 cannot be stored exactly in binary (as on the Python numbers page). For decimal steps, use `linspace`.

## linspace: a number of points between two ends

`np.linspace(start, stop, num)` returns exactly `num` evenly spaced values, **including both ends** by default:

```python
import numpy as np

print(np.linspace(0, 1, 5))
print(np.linspace(1, 1.2, 3))
print(np.linspace(0, 100, 3))
print(np.linspace(0, 1, 4, endpoint=False))
```

```text
[0.   0.25 0.5  0.75 1.  ]
[1.  1.1 1.2]
[  0.  50. 100.]
[0.   0.25 0.5  0.75]
```

You choose the count, so there are no surprises. `endpoint=False` leaves out the stop value, which is useful for repeating cycles such as angles around a circle.

### Getting the step back

`retstep=True` also returns the gap between points:

```python
import numpy as np

points, step = np.linspace(0, 10, 5, retstep=True)
print(points, step)
```

```text
[ 0.   2.5  5.   7.5 10. ] 2.5
```

### arange or linspace?

| You know | Use |
|---|---|
| The step, with whole numbers (every 5 minutes) | `np.arange` |
| How many points you want | `np.linspace` |
| A decimal step | `np.linspace` (work out the count) |

## Drawing a curve

`linspace` is the standard way to get x values for plotting a function. Here are 9 points on the curve y = x², and a sine wave sampled at 5 angles:

```python
import numpy as np

x = np.linspace(-2, 2, 9)
y = x ** 2
for xi, yi in zip(x, y):
    print(f"x={xi:5.1f}  y={yi:4.2f}")
angles = np.linspace(0, 2 * np.pi, 5)
print(np.sin(angles).round(3))
```

```text
x= -2.0  y=4.00
x= -1.5  y=2.25
x= -1.0  y=1.00
x= -0.5  y=0.25
x=  0.0  y=0.00
x=  0.5  y=0.25
x=  1.0  y=1.00
x=  1.5  y=2.25
x=  2.0  y=4.00
[ 0.  1.  0. -1. -0.]
```

For a smooth chart you would use 200 or more points; the idea is the same. (The tiny `-0.` is just rounding of a value extremely close to zero.)

## logspace and geomspace: multiplying steps

Some quantities grow by **multiplying**: 1, 10, 100, 1000. `np.geomspace` gives evenly spaced numbers on a logarithmic scale between two values, and `np.logspace` does the same using powers of 10:

```python
import numpy as np

print(np.geomspace(1, 1000, 4))
print(np.logspace(0, 3, 4))
print(np.geomspace(100, 1600, 5))
```

```text
[   1.   10.  100. 1000.]
[   1.   10.  100. 1000.]
[ 100.  200.  400.  800. 1600.]
```

These are useful for testing settings across a wide range, such as a learning rate of 0.001, 0.01, 0.1 and 1 in machine learning.

## Grids of coordinates: meshgrid

To calculate a value at every point of a 2D grid (a heat map, a terrain, an image), you need the x and y coordinate of each point. `np.meshgrid` builds them from two 1D ranges:

```python
import numpy as np

x = np.arange(3)
y = np.arange(2)
xx, yy = np.meshgrid(x, y)
print(xx)
print(yy)
print(xx + 10 * yy)
```

```text
[[0 1 2]
 [0 1 2]]
[[0 0 0]
 [1 1 1]]
[[ 0  1  2]
 [10 11 12]]
```

`xx` holds the x coordinate of every point and `yy` the y coordinate, both with the grid's shape. Any formula of x and y then works on the whole grid at once. For example, the distance of every point from the centre:

```python
import numpy as np

x = np.linspace(-1, 1, 5)
xx, yy = np.meshgrid(x, x)
distance = np.sqrt(xx ** 2 + yy ** 2)
print(distance.round(2))
```

```text
[[1.41 1.12 1.   1.12 1.41]
 [1.12 0.71 0.5  0.71 1.12]
 [1.   0.5  0.   0.5  1.  ]
 [1.12 0.71 0.5  0.71 1.12]
 [1.41 1.12 1.   1.12 1.41]]
```

## Repeating patterns: tile and repeat

Two more helpers build arrays by repetition:

```python
import numpy as np

pattern = np.array([1, 2, 3])
print(np.tile(pattern, 3))
print(np.repeat(pattern, 2))
week = np.tile(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], 2)
print(week[:9])
```

```text
[1 2 3 1 2 3 1 2 3]
[1 1 2 2 3 3]
['Mon' 'Tue' 'Wed' 'Thu' 'Fri' 'Sat' 'Sun' 'Mon' 'Tue']
```

`tile` repeats the whole array; `repeat` repeats each element.

## Common mistakes

- **Expecting `arange` to include the stop value.** It never does.
- **Using `arange` with decimal steps** and getting an extra or missing element. Use `linspace`.
- **Confusing the third argument**: in `arange` it is the step, in `linspace` it is the number of points.
- **Writing loops over coordinates** instead of using `meshgrid`.

## Summary

- `np.arange(start, stop, step)` works like `range` and returns an array; the stop is excluded.
- `np.linspace(start, stop, num)` gives exactly `num` points, including both ends.
- Prefer `linspace` for decimal steps; floating-point rounding makes `arange` unpredictable.
- `geomspace` and `logspace` create multiplying sequences.
- `meshgrid` builds coordinate grids; `tile` and `repeat` build repeating patterns.
