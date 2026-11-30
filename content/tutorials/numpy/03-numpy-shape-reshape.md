---
title: NumPy shape and reshape
summary: Read an array's shape and change it without copying data.
chapter: Arrays
minutes: 6
quiz:
  - q: "What is the shape of `np.array([[1, 2, 3], [4, 5, 6]])`?"
    kind: single
    options: ["(3, 2)", "(2, 3)", "(6,)"]
    correct: [1]
    explain: "Shape is (rows, columns): 2 rows of 3."
  - q: "Can you reshape an array of 6 values into shape (4, 2)?"
    kind: single
    options: ["Yes", "No: 4 × 2 = 8, not 6"]
    correct: [1]
    explain: "The new shape must hold exactly the same number of elements."
---
## shape and size

The **shape** is a tuple with the length of each dimension.

```python
import numpy as np

a = np.array([[1, 2, 3],
              [4, 5, 6]])
print(a.shape)  # (2, 3)  → 2 rows, 3 columns
print(a.size)   # 6       → total number of elements
```

## reshape()

`reshape()` arranges the same values into a new shape. The number of elements must stay the same.

```python
a = np.arange(6)       # [0 1 2 3 4 5]
b = a.reshape(2, 3)
print(b)
```

```text
[[0 1 2]
 [3 4 5]]
```

Use `-1` to let NumPy work out one dimension for you:

```python
c = a.reshape(3, -1)   # 3 rows, NumPy computes 2 columns
print(c.shape)         # (3, 2)
```

## Flattening

```python
print(b.flatten())     # [0 1 2 3 4 5]
```

## Transposing

`.T` swaps rows and columns:

```python
print(b.T.shape)       # (3, 2)
```
