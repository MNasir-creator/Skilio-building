---
title: NumPy introduction
summary: What NumPy is, why data science is built on it, how to install and import it, and your first arrays and calculations.
chapter: Getting started
minutes: 9
quiz:
  - q: "How is NumPy usually imported?"
    kind: single
    options: ["import numpy", "import numpy as np", "from numpy import *"]
    correct: [1]
    explain: "The community convention is import numpy as np, and almost all documentation uses it."
  - q: "Why are NumPy arrays faster than Python lists for maths?"
    kind: single
    options: ["They store items of one type in one block of memory and run loops in C", "They use less colourful syntax", "They skip calculations"]
    correct: [0]
    explain: "Arrays store one type contiguously, so operations run in optimised C code instead of a Python loop."
  - q: "What does `np.array([1, 2, 3]) * 2` give?"
    kind: single
    options: ["[1, 2, 3, 1, 2, 3]", "[2 4 6]", "An error"]
    correct: [1]
    explain: "Maths on an array applies to every element. A list would be repeated instead."
  - q: "Which libraries are built on top of NumPy?"
    kind: multiple
    options: ["Pandas", "scikit-learn", "Matplotlib"]
    correct: [0, 1, 2]
    explain: "All three use NumPy arrays under the hood."
---
**NumPy** (short for Numerical Python) is the library that turned Python into a language for science and data. It adds one powerful new type, the **array**: a grid of numbers that you can do maths on all at once, very fast. Pandas tables, scikit-learn models, Matplotlib charts, image processing, simulations and deep-learning frameworks all build on NumPy arrays or copy their design. Learning NumPy means learning the foundation that the whole Python data world stands on.

In this course you will learn to create arrays, change their shape, select data from them, calculate with whole arrays at once, and apply NumPy to real tasks such as statistics, images and simulations.

## Why not just use lists?

Python lists are flexible: they can hold anything, and grow and shrink freely. But that flexibility makes them slow for numbers, and they do not understand maths:

```python
prices = [10, 20, 30]
print(prices * 2)
print([p * 2 for p in prices])
```

```text
[10, 20, 30, 10, 20, 30]
[20, 40, 60]
```

Multiplying a list **repeats** it. To double each price you need a loop or comprehension. With NumPy, maths applies to every element automatically:

```python
import numpy as np

prices = np.array([10, 20, 30])
print(prices * 2)
print(prices + 5)
print(prices * np.array([1, 2, 3]))
```

```text
[20 40 60]
[15 25 35]
[10 40 90]
```

This style, operating on whole arrays instead of writing loops, is called **vectorisation**. It is shorter to write, easier to read and, as the next page shows, often a hundred times faster.

## What makes NumPy fast

A Python list stores **references** to separate objects scattered around memory, and each one can be a different type. A NumPy array stores raw numbers of **one type** in **one continuous block** of memory. When you write `prices * 2`, NumPy runs a tight loop in compiled C code over that block, without checking types or creating Python objects for every element.

The price is that an array holds only one type (all integers, or all floats) and has a fixed size. For numerical work that is exactly what you want.

## Installing and importing

NumPy comes with Anaconda and most data science environments. Otherwise install it with pip:

```bash
pip install numpy
```

The standard way to import it is with the short name `np`, which you will see in all documentation and examples:

```python
import numpy as np

print(np.__version__ >= "1")
print(np.pi)
```

```text
True
3.141592653589793
```

The "Try it yourself" box on these pages already has NumPy available, so you can run every example in the browser.

## Your first arrays

`np.array` turns a list (or a list of lists) into an array:

```python
import numpy as np

temps = np.array([21.5, 23.0, 19.8, 25.1])
print(temps)
print(type(temps).__name__)
print(temps.dtype, temps.shape, temps.size)
```

```text
[21.5 23.  19.8 25.1]
ndarray
float64 (4,) 4
```

Every array knows a few things about itself:

- `dtype`: the type of its elements, here 64-bit floats.
- `shape`: the size along each dimension, here 4 elements in one dimension.
- `size`: the total number of elements.

A list of lists becomes a **two-dimensional** array, like a table with rows and columns:

```python
import numpy as np

scores = np.array([
    [70, 85, 90],
    [60, 75, 80],
])
print(scores)
print(scores.shape, scores.ndim)
print(scores[1, 2])
```

```text
[[70 85 90]
 [60 75 80]]
(2, 3) 2
80
```

`shape` is `(2, 3)`: 2 rows and 3 columns. `ndim` is the number of dimensions. `scores[1, 2]` reads row 1, column 2 (counting from 0), which is 80.

## Calculating with arrays

Arrays come with fast built-in calculations:

```python
import numpy as np

temps = np.array([21.5, 23.0, 19.8, 25.1, 22.4])
print("mean:", temps.mean().round(2))
print("max:", temps.max(), "on day", temps.argmax())
print("above 22:", temps[temps > 22])
print("in Fahrenheit:", temps * 9 / 5 + 32)
```

```text
mean: 22.36
max: 25.1 on day 3
above 22: [23.  25.1 22.4]
in Fahrenheit: [70.7  73.4  67.64 77.18 72.32]
```

In four short lines you found the average, the hottest day, filtered the warm days and converted every value. Each of these is covered in depth later in the course.

## A tiny real example

A shop sells three products. Here are the prices and the units sold over two days:

```python
import numpy as np

prices = np.array([1.5, 4.0, 25.0])
units = np.array([
    [10, 3, 1],
    [12, 5, 2],
])
revenue = units * prices
print(revenue)
print("per day:", revenue.sum(axis=1))
print("per product:", revenue.sum(axis=0))
print("total:", revenue.sum())
```

```text
[[15. 12. 25.]
 [18. 20. 50.]]
per day: [52. 88.]
per product: [33. 32. 75.]
total: 140.0
```

`units * prices` multiplied each row by the price list, a feature called **broadcasting**. `sum(axis=1)` adds across each row (per day), and `sum(axis=0)` adds down each column (per product). Axes and broadcasting are two of NumPy's central ideas, and each gets its own page.

## NumPy and the rest of the data world

You will meet NumPy arrays everywhere:

- **Pandas** stores many columns as NumPy arrays; `df["price"].to_numpy()` gives you one.
- **Matplotlib** draws charts from arrays.
- **scikit-learn** expects arrays of features and labels.
- **Images** are arrays of pixel values; a photo is a 3D array of height, width and colour.
- **Deep learning** libraries such as PyTorch use "tensors" designed to work just like NumPy arrays.

Knowing NumPy makes all of these easier to learn.

## What you will learn

1. **Arrays:** creating them, ranges, data types, shapes, stacking, indexing and the difference between views and copies.
2. **Computing:** element-wise maths, broadcasting, aggregations, sorting, conditions, missing values and random numbers.
3. **Applied NumPy:** linear algebra, statistics, saving files, writing fast vectorised code, images, dates and a final project.

## Summary

- NumPy adds the **array**: a fast grid of numbers of one type.
- Import it as `import numpy as np`; create arrays with `np.array(...)`.
- Maths on an array applies to every element (vectorisation), with no loops.
- Arrays know their `dtype`, `shape`, `ndim` and `size`.
- Pandas, Matplotlib, scikit-learn and image tools are all built on NumPy.
