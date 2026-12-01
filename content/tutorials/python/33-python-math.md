---
title: Python math and statistics
summary: The math module for square roots, rounding, powers, logarithms and angles, and the statistics module for averages and spread.
chapter: Modules
minutes: 10
quiz:
  - q: "What is `math.ceil(4.2)`?"
    kind: single
    options: ["4", "5", "4.2", "4.0"]
    correct: [1]
    explain: "ceil rounds up to the next whole number."
  - q: "What is `math.floor(-4.2)`?"
    kind: single
    options: ["-4", "-5", "4"]
    correct: [1]
    explain: "floor rounds down, towards minus infinity, so -4.2 becomes -5."
  - q: "Which function measures the middle value of a sorted list?"
    kind: single
    options: ["statistics.mean", "statistics.median", "statistics.mode"]
    correct: [1]
    explain: "The median is the middle value (or the average of the two middle values)."
  - q: "Do math.sin and math.cos take degrees or radians?"
    kind: single
    options: ["Degrees", "Radians"]
    correct: [1]
    explain: "Convert degrees first with math.radians()."
  - q: "What does `math.isclose(0.1 + 0.2, 0.3)` return?"
    kind: single
    options: ["True", "False"]
    correct: [0]
    explain: "isclose allows for tiny floating-point errors, so it returns True."
---
Python's arithmetic operators cover everyday sums, but real calculations soon need more: square roots for distances, rounding up for "how many boxes do I need", logarithms for growth, angles for maps and graphics, and averages for data. The **math** module provides fast, precise mathematical functions, and the **statistics** module adds the basic tools for describing data. Both come with Python; there is nothing to install.

## Square roots and powers

```python
import math

print(math.sqrt(49))
print(math.isqrt(50))        # whole-number square root
print(math.pow(2, 10))       # always a float
print(2 ** 10)               # the operator keeps ints
```

```text
7.0
7
1024.0
1024
```

A classic use is the distance between two points, using Pythagoras:

```python
import math

a = (1, 2)
b = (4, 6)
distance = math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2)
print(distance)
print(math.dist(a, b))       # the same, built in
```

```text
5.0
5.0
```

## Rounding up, down and towards zero

`round()` rounds to the nearest value. The math module adds three more ways:

```python
import math

for x in [4.2, 4.8, -4.2]:
    print(x, math.floor(x), math.ceil(x), math.trunc(x))
```

```text
4.2 4 5 4
4.8 4 5 4
-4.2 -5 -4 -4
```

- `floor` rounds **down** (towards minus infinity).
- `ceil` rounds **up** (towards plus infinity).
- `trunc` cuts off the decimals (towards zero), like `int()`.

`ceil` answers "how many do I need?" questions, where a partial group still needs a whole one:

```python
import math

students = 47
per_room = 10
print("Rooms needed:", math.ceil(students / per_room))
```

```text
Rooms needed: 5
```

## Constants

```python
import math

print(math.pi)
print(math.e)
print(math.inf > 10 ** 100)
print(math.isnan(math.nan))
```

```text
3.141592653589793
2.718281828459045
True
True
```

`math.inf` (infinity) is a handy starting value when searching for a minimum; `math.nan` ("not a number") marks missing or undefined results, and you will see it often in Pandas.

## Circles and angles

The trigonometry functions work in **radians**, not degrees. Convert with `math.radians` and `math.degrees`:

```python
import math

radius = 3
print(round(math.pi * radius ** 2, 2))      # area of a circle
angle = math.radians(30)
print(round(math.sin(angle), 3))
print(round(math.degrees(math.pi / 4), 1))
```

```text
28.27
0.5
45.0
```

## Logarithms and exponentials

Logarithms answer "how many times must I multiply?" They are common in finance and science:

```python
import math

print(math.log10(1000))
print(math.log2(1024))
print(round(math.log(math.e ** 3), 6))
print(round(math.exp(1), 4))

# How many years until money doubles at 7% a year?
years = math.log(2) / math.log(1.07)
print(round(years, 1))
```

```text
3.0
10.0
3.0
2.7183
10.2
```

## Whole-number helpers

```python
import math

print(math.factorial(6))
print(math.gcd(48, 36))      # greatest common divisor
print(math.lcm(4, 6))        # least common multiple
print(math.comb(5, 2))       # ways to choose 2 from 5
print(math.perm(5, 2))       # ordered arrangements of 2 from 5
print(math.prod([2, 3, 4]))  # multiply all items
```

```text
720
12
12
10
20
24
```

## Comparing floats safely

As the numbers page explained, floats carry tiny rounding errors. `math.isclose` compares them with a tolerance:

```python
import math

total = 0.1 + 0.2
print(total == 0.3)
print(math.isclose(total, 0.3))
print(math.isclose(100, 101, rel_tol=0.02))
```

```text
False
True
True
```

`rel_tol=0.02` means "within 2% of each other".

## The statistics module

`statistics` describes a collection of numbers:

```python
import statistics as st

marks = [72, 85, 90, 66, 85, 78, 94]
print("mean:", round(st.mean(marks), 2))
print("median:", st.median(marks))
print("mode:", st.mode(marks))
print("stdev:", round(st.stdev(marks), 2))
print("range:", max(marks) - min(marks))
```

```text
mean: 81.43
median: 85
mode: 85
stdev: 9.96
range: 28
```

- The **mean** is the ordinary average.
- The **median** is the middle value when the data is sorted; it is not pulled around by a few extreme values.
- The **mode** is the most common value.
- The **standard deviation** measures how spread out the values are.

The median is often a better summary than the mean for things like salaries or house prices, where a few very large values would distort the average:

```python
import statistics as st

salaries = [42000, 45000, 47000, 51000, 400000]
print(st.mean(salaries))
print(st.median(salaries))
```

```text
117000
47000
```

## When to reach for NumPy

`math` works on one number at a time and `statistics` on small lists. For thousands or millions of values, NumPy (the next course) does the same calculations on whole arrays at once, far faster. The ideas you learn here carry over directly.

## Common mistakes

- **Passing degrees to `sin`, `cos` or `tan`.** Convert with `math.radians` first.
- **Expecting `math.floor(-4.2)` to be -4.** Floor rounds down to -5; use `math.trunc` to cut towards zero.
- **Taking the square root of a negative number**: `math.sqrt(-1)` raises `ValueError`.
- **Using the mean for skewed data.** Look at the median too.

## Summary

- `math.sqrt`, `math.isqrt`, `math.dist` and `**` cover roots, distances and powers.
- `floor`, `ceil` and `trunc` round down, up and towards zero; `ceil` answers "how many do I need".
- `math.pi`, `math.e`, `math.inf` and `math.nan` are useful constants.
- Trigonometry uses radians; logs and `exp` handle growth.
- `math.isclose` compares floats safely.
- `statistics` provides mean, median, mode and standard deviation.
