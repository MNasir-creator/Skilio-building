---
title: NumPy indexing and slicing
summary: Pick single values, rows, columns and filtered values.
chapter: Arrays
minutes: 8
quiz:
  - q: "With `a = np.array([[1, 2, 3], [4, 5, 6]])`, what is `a[1, 2]`?"
    kind: single
    options: ["2", "6", "5"]
    correct: [1]
    explain: "Row 1 (the second row), column 2 (the third column) holds 6."
  - q: "With `a = np.array([5, 12, 3, 20])`, what is `a[a > 10]`?"
    kind: single
    options: ["[12 20]", "[True False]", "[False True False True]"]
    correct: [0]
    explain: "A boolean mask keeps only the elements where the condition is True."
---
## 1-D indexing

Indexes start at 0, and negative indexes count from the end:

```python
import numpy as np

a = np.array([10, 20, 30, 40])
print(a[0])    # 10
print(a[-1])   # 40
print(a[1:3])  # [20 30]
```

## 2-D indexing

Use `[row, column]`:

```python
m = np.array([[1, 2, 3],
              [4, 5, 6]])
print(m[0, 1])   # 2
print(m[1, -1])  # 6
print(m[:, 0])   # first column: [1 4]
print(m[1, :])   # second row:   [4 5 6]
```

## Slicing with steps

```python
a = np.arange(10)
print(a[::2])   # [0 2 4 6 8]
print(a[::-1])  # reversed
```

## Boolean masks

A condition on an array returns an array of `True`/`False`. Use it to filter:

```python
scores = np.array([45, 82, 67, 91])
passed = scores >= 60
print(passed)          # [False  True  True  True]
print(scores[passed])  # [82 67 91]
print(scores[scores > 80])  # [82 91]
```

Combine conditions with `&` (and) and `|` (or), each in brackets:

```python
print(scores[(scores > 50) & (scores < 90)])  # [82 67]
```

## Slices are views

A slice shares memory with the original. Changing it changes the original, so use `.copy()` when you need an independent array.
