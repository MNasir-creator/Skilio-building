---
title: NumPy data types
summary: dtype, converting types with astype and why it matters.
chapter: Arrays
minutes: 5
quiz:
  - q: "What is the dtype of `np.array([1.5, 2, 3])`?"
    kind: single
    options: ["int64", "float64", "object"]
    correct: [1]
    explain: "All elements share one type. Because 1.5 is a float, the whole array becomes float64."
  - q: "Which method converts an array to another type?"
    kind: single
    options: ["convert()", "astype()", "to()"]
    correct: [1]
    explain: "astype() returns a copy with the new dtype."
---
Every NumPy array has **one** data type, stored in `.dtype`.

```python
import numpy as np

a = np.array([1, 2, 3])
b = np.array([1.5, 2, 3])
c = np.array(["a", "b"])
print(a.dtype, b.dtype, c.dtype)
```

```text
int64 float64 <U1
```

Because `1.5` is a float, NumPy stores **all** of `b` as floats.

## Common types

| Code      | Meaning                      |
|-----------|------------------------------|
| `int64`   | whole numbers                |
| `float64` | decimal numbers              |
| `bool`    | `True` / `False`             |
| `<U`      | text (Unicode strings)       |

## Choosing a type

```python
x = np.array([1, 2, 3], dtype=float)
print(x)   # [1. 2. 3.]
```

## Converting with astype()

```python
prices = np.array([99.9, 150.2, 20.7])
whole = prices.astype(int)
print(whole)   # [ 99 150  20]  (decimals are cut off, not rounded)
```

To round first: `np.round(prices).astype(int)`.
