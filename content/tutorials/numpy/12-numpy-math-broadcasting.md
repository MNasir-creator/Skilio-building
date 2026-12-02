---
title: NumPy maths and broadcasting
summary: Element-wise operations and how arrays of different shapes combine.
chapter: Computing
minutes: 8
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
---
## Element-wise operations

Maths between an array and a number applies to **every element**:

```python
import numpy as np

a = np.array([1, 2, 3])
print(a + 10)   # [11 12 13]
print(a * 2)    # [2 4 6]
print(a ** 2)   # [1 4 9]
```

Between two arrays of the same shape, NumPy pairs elements up:

```python
b = np.array([10, 20, 30])
print(a + b)    # [11 22 33]
print(b / a)    # [10. 10. 10.]
```

## Universal functions

```python
x = np.array([1, 4, 9])
print(np.sqrt(x))    # [1. 2. 3.]
print(np.exp([0, 1]))
print(np.round(np.array([1.234, 5.678]), 1))  # [1.2 5.7]
```

## Broadcasting

When shapes differ, NumPy **stretches** the smaller one if it can. A row is repeated for every row of a table:

```python
table = np.array([[1, 2, 3],
                  [4, 5, 6]])
row = np.array([10, 20, 30])
print(table + row)
```

```text
[[11 22 33]
 [14 25 36]]
```

The rule: compare shapes from the right. Two dimensions fit when they are **equal** or one of them is **1**. Otherwise you get an error.

## A real example: discounts per product

```python
prices = np.array([[100, 200],     # shop A
                   [110, 190]])    # shop B
discount = np.array([0.9, 0.8])    # per product
print(prices * discount)
```
