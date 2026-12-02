---
title: NumPy maths - element-wise operations and ufuncs
summary: Arithmetic on whole arrays, universal functions such as sqrt, exp and log, rounding, comparing floats safely, in-place operations and a first look at broadcasting.
chapter: Computing
minutes: 11
quiz:
  - q: "What is `np.array([1, 2, 3]) * 2`?"
    kind: single
    options: ["[1 2 3 1 2 3]", "[2 4 6]", "An error"]
    correct: [1]
    explain: "Operations apply to each element: every value is doubled."
  - q: "What is `np.array([1, 2, 3]) + np.array([10, 20, 30])`?"
    kind: single
    options: ["[11 22 33]", "[1 2 3 10 20 30]", "66"]
    correct: [0]
    explain: "Arrays of the same shape are added element by element."
  - q: "What is a ufunc?"
    kind: single
    options: ["A user-defined class", "A universal function that works element by element on arrays, such as np.sqrt", "A unit test"]
    correct: [1]
    explain: "ufuncs run fast compiled loops over every element."
  - q: "Why use `np.isclose(a, b)` instead of `a == b` for floats?"
    kind: single
    options: ["It is faster", "Tiny rounding errors make exact equality fail", "== does not work on arrays"]
    correct: [1]
    explain: "0.1 + 0.2 is not exactly 0.3 in binary floating point."
  - q: "What does `np.log(0)` give?"
    kind: single
    options: ["0", "-inf, with a warning", "An exception that stops the program"]
    correct: [1]
    explain: "NumPy returns -inf (or nan for invalid input) and warns instead of raising."
---
The heart of NumPy is doing maths on whole arrays at once. Instead of looping over each number, you write the formula once and NumPy applies it to every element, in fast compiled code. This page covers arithmetic operators, NumPy's large library of **universal functions** (ufuncs) such as square roots, exponentials and trigonometry, rounding, comparing decimals safely, and a first look at **broadcasting**, which lets arrays of different shapes work together. The next page explains broadcasting in depth.

## Arithmetic operators

Every Python arithmetic operator works element by element:

```python
import numpy as np

a = np.array([10, 20, 30, 40])
b = np.array([1, 2, 3, 4])
print(a + b)
print(a - b)
print(a * b)
print(a / b)
print(a // 3)
print(a % 3)
print(b ** 2)
```

```text
[11 22 33 44]
[ 9 18 27 36]
[ 10  40  90 160]
[10. 10. 10. 10.]
[ 3  6 10 13]
[1 2 0 1]
[ 1  4  9 16]
```

The arrays must have the same shape (or shapes that broadcast, below). Each result is a **new** array; `a` and `b` are unchanged.

Operations with a single number apply that number to every element:

```python
import numpy as np

celsius = np.array([-5.0, 0.0, 12.5, 30.0])
print(celsius * 9 / 5 + 32)
prices = np.array([19.99, 5.49, 102.0])
print((prices * 1.17).round(2))
```

```text
[23.  32.  54.5 86. ]
[ 23.39   6.42 119.34]
```

The second line adds 17% tax to every price in one expression.

## Universal functions (ufuncs)

NumPy has fast element-wise versions of all the common maths functions. They are called **ufuncs**:

```python
import numpy as np

x = np.array([1.0, 4.0, 9.0, 16.0])
print(np.sqrt(x))
print(np.square(x))
print(np.abs(np.array([-3, 2, -1])))
print(np.exp(np.array([0, 1, 2])).round(3))
print(np.log(np.array([1, np.e, 100])).round(3))
print(np.log10(np.array([1, 10, 1000])))
```

```text
[1. 2. 3. 4.]
[  1.  16.  81. 256.]
[3 2 1]
[1.    2.718 7.389]
[0.    1.    4.605]
[0. 1. 3.]
```

| Group | Functions |
|---|---|
| Powers and roots | `np.sqrt`, `np.square`, `np.power`, `np.cbrt` |
| Exponentials and logs | `np.exp`, `np.log` (natural), `np.log10`, `np.log2`, `np.log1p` |
| Trigonometry | `np.sin`, `np.cos`, `np.tan`, `np.arcsin`, `np.deg2rad`, `np.rad2deg` |
| Rounding | `np.round`, `np.floor`, `np.ceil`, `np.trunc` |
| Signs | `np.abs`, `np.sign` |
| Two arrays | `np.maximum`, `np.minimum`, `np.add`, `np.multiply` |

Use the NumPy versions, not the `math` module, on arrays: `math.sqrt` only accepts a single number.

### Trigonometry

Trigonometric functions use **radians**. Convert from degrees with `np.deg2rad` (or multiply by `np.pi / 180`):

```python
import numpy as np

degrees = np.array([0, 30, 45, 60, 90])
radians = np.deg2rad(degrees)
print(np.sin(radians).round(3))
print(np.cos(radians).round(3))
```

```text
[0.    0.5   0.707 0.866 1.   ]
[1.    0.866 0.707 0.5   0.   ]
```

### Element-wise maximum and minimum

`np.maximum` and `np.minimum` compare two arrays (or an array and a number) element by element. They are different from `max()`, which finds the single largest value:

```python
import numpy as np

week1 = np.array([5, 8, 2, 9])
week2 = np.array([7, 3, 4, 9])
print(np.maximum(week1, week2))
print(np.maximum(np.array([-2, 5, -1]), 0))
print(week1.max())
```

```text
[7 8 4 9]
[0 5 0]
9
```

`np.maximum(values, 0)` replaces negatives with 0, a common step called **ReLU** in neural networks.

## Rounding

```python
import numpy as np

values = np.array([1.234, 2.5, -1.5, 3.789])
print(np.round(values, 1))
print(np.round(values))
print(np.floor(values))
print(np.ceil(values))
print(np.trunc(values))
```

```text
[ 1.2  2.5 -1.5  3.8]
[ 1.  2. -2.  4.]
[ 1.  2. -2.  3.]
[ 2.  3. -1.  4.]
[ 1.  2. -1.  3.]
```

`np.round` rounds exact halves to the nearest **even** number (2.5 becomes 2, -1.5 becomes -2). `floor` always goes down, `ceil` always up and `trunc` toward zero.

## Comparing floats safely

Decimal numbers are stored in binary with tiny rounding errors, so results that should be equal may differ in the last digit:

```python
import numpy as np

a = np.array([0.1 + 0.2, 1 / 3 * 3])
b = np.array([0.3, 1.0])
print(a == b)
print(np.isclose(a, b))
print(np.allclose(a, b))
```

```text
[False  True]
[ True  True]
True
```

`0.1 + 0.2` is not exactly `0.3`, so `==` says `False` (the second pair happens to round back exactly). `np.isclose` checks equality within a small tolerance, element by element, and `np.allclose` checks that all pairs are close. Use them whenever you compare calculated floats, especially in tests.

## Invalid operations: inf and nan

Instead of stopping your program, NumPy returns special values and prints a warning:

```python
import numpy as np

with np.errstate(divide="ignore", invalid="ignore"):
    print(np.array([1.0, -1.0, 0.0]) / 0)
    print(np.log(np.array([0.0, -1.0])))
    print(np.sqrt(np.array([-4.0])))
```

```text
[ inf -inf  nan]
[-inf  nan]
[nan]
```

- `inf` and `-inf` are infinity (dividing a non-zero number by zero, the log of zero).
- `nan` means "not a number" (0 / 0, the log or square root of a negative number).

The `np.errstate` block silences the warnings here. In real code, warnings are useful: they tell you that bad values entered your data. The missing values page shows how to find and handle `nan`.

## In-place operations

`+=`, `-=`, `*=` and friends change the array **in place** instead of creating a new one. That saves memory for big arrays:

```python
import numpy as np

balance = np.array([100.0, 250.0, 80.0])
balance *= 1.05
balance += 10
print(balance)
counts = np.array([1, 2, 3])
try:
    counts *= 1.5
except TypeError:
    print("TypeError: cannot store floats in an int array in place")
```

```text
[115.  272.5  94. ]
TypeError: cannot store floats in an int array in place
```

An in-place operation cannot change the dtype, so multiplying an integer array by 1.5 in place fails. Use `counts = counts * 1.5` to get a new float array instead.

## A first look at broadcasting

Arrays of **different shapes** can still be combined when their shapes are compatible. The simplest case is an array and a single number, which you have already used. The next case is a 2D table and a 1D row:

```python
import numpy as np

units = np.array([
    [10, 3, 1],
    [12, 5, 2],
    [ 8, 4, 0],
])
prices = np.array([1.5, 4.0, 25.0])
revenue = units * prices
print(revenue)
print(revenue.sum(axis=1))
```

```text
[[15. 12. 25.]
 [18. 20. 50.]
 [12. 16.  0.]]
[52. 88. 28.]
```

`prices` has shape `(3,)` and `units` has shape `(3, 3)`. NumPy **stretches** the price row so it applies to every row of the table, without actually copying it. Each column is multiplied by its own price. That is broadcasting, and the next page explains the exact rules, including how to combine columns as well as rows.

## Speed: why avoid loops

The loop below and the one-line expression compute the same thing, but the vectorised version is far faster and shorter:

```python
import numpy as np

x = np.linspace(0, 10, 100_000)
loop_result = np.empty_like(x)
for i in range(len(x)):
    loop_result[i] = 3 * x[i] ** 2 + 2 * x[i] + 1
vector_result = 3 * x ** 2 + 2 * x + 1
print(np.allclose(loop_result, vector_result))
```

```text
True
```

The vectorisation page shows how to measure the difference and rewrite loops step by step.

## Common mistakes

- **Using the `math` module on arrays**: use `np.sqrt`, `np.log` and friends.
- **Degrees in trig functions**: convert to radians first.
- **Comparing floats with `==`**: use `np.isclose`.
- **In-place maths that needs a new dtype**: write `a = a * 1.5` instead of `a *= 1.5` on integers.
- **Ignoring `inf` and `nan` warnings**, which often point to bad data.

## Summary

- Arithmetic operators work element by element; a single number applies to every element.
- Ufuncs such as `np.sqrt`, `np.exp`, `np.log` and `np.sin` work on whole arrays.
- `np.round` rounds halves to even; `floor`, `ceil` and `trunc` give the other rules.
- Compare floats with `np.isclose` and `np.allclose`.
- Invalid maths gives `inf` or `nan` with a warning; in-place operators save memory but keep the dtype.
- Broadcasting lets a row combine with every row of a table, without loops.
