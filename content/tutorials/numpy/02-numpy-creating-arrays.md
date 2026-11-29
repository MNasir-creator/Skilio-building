---
title: Creating NumPy arrays
summary: Build arrays from lists, ranges, zeros and ones.
chapter: Arrays
minutes: 6
quiz:
  - q: "What does `np.arange(0, 10, 2)` produce?"
    kind: single
    options: ["[0 2 4 6 8]", "[0 2 4 6 8 10]", "[2 4 6 8 10]"]
    correct: [0]
    explain: "arange stops before the end value, like range()."
  - q: "What is `np.zeros(3)`?"
    kind: single
    options: ["[0 0 0] as integers", "[0. 0. 0.] as floats", "An empty array"]
    correct: [1]
    explain: "zeros() returns floats by default: [0. 0. 0.]."
---
## From a list

```python
import numpy as np

a = np.array([1, 2, 3])
print(a)
print(type(a))
```

```text
[1 2 3]
<class 'numpy.ndarray'>
```

`ndarray` means **n-dimensional array**.

## Dimensions

```python
b = np.array([[1, 2, 3],
              [4, 5, 6]])     # 2-D: 2 rows, 3 columns
print(b.ndim)   # 2
```

- 0-D: a single value, e.g. `np.array(7)`
- 1-D: a row of values
- 2-D: a table (rows and columns)
- 3-D and up: stacks of tables, e.g. images

## Ready-made arrays

```python
print(np.zeros(3))          # [0. 0. 0.]
print(np.ones((2, 2)))      # 2×2 of ones
print(np.full(3, 7))        # [7 7 7]
print(np.arange(0, 10, 2))  # [0 2 4 6 8]
print(np.linspace(0, 1, 5)) # [0.   0.25 0.5  0.75 1.  ]
```

`arange` steps by a fixed amount; `linspace` gives a fixed **number** of evenly spaced values, including the end.
