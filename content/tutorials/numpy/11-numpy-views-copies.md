---
title: Views and copies
summary: Understand when NumPy shares memory (views) and when it copies data, how to tell the difference, and how to avoid accidental changes.
chapter: Arrays
minutes: 9
quiz:
  - q: "Which of these returns a view of the original data?"
    kind: single
    options: ["a[1:4]", "a[[1, 2, 3]]", "a[a > 2]"]
    correct: [0]
    explain: "Basic slices are views; fancy and boolean indexing make copies."
  - q: "What does `b = a` do?"
    kind: single
    options: ["Copies the array", "Makes b another name for the same array", "Creates a view with a new shape"]
    correct: [1]
    explain: "Assignment never copies; both names point to one array."
  - q: "How can you check whether two arrays share memory?"
    kind: single
    options: ["a == b", "np.shares_memory(a, b)", "a is b"]
    correct: [1]
    explain: "shares_memory tells you if changing one could change the other."
  - q: "You pass an array to a function that changes it in place. How do you protect the original?"
    kind: single
    options: ["Pass a.copy()", "Pass a[:]", "Nothing can be done"]
    correct: [0]
    explain: "a[:] is still a view; .copy() is independent."
---
NumPy is fast partly because it avoids copying data whenever it can. Many operations return a **view**: a new array object that looks at the **same memory** as the original, perhaps with a different shape or a subset of the elements. Views are cheap, even for gigabytes of data, but they have a side effect that surprises almost everyone at first: changing a view changes the original. This page explains which operations make views and which make copies, and how to stay in control.

## Assignment is not a copy

First, plain assignment does not create anything new. Both names refer to the **same** array:

```python
import numpy as np

a = np.array([1, 2, 3])
b = a
b[0] = 100
print(a)
print(b is a)
```

```text
[100   2   3]
True
```

This is the same as with Python lists. Use `.copy()` to get an independent array:

```python
import numpy as np

a = np.array([1, 2, 3])
c = a.copy()
c[0] = 100
print(a, c)
```

```text
[1 2 3] [100   2   3]
```

## Slices are views

A basic slice gives a view into the same data:

```python
import numpy as np

prices = np.array([10, 20, 30, 40, 50])
middle = prices[1:4]
middle[:] = 0
print(prices)
print(middle.base is prices)
```

```text
[10  0  0  0 50]
True
```

Setting the slice to 0 changed `prices` itself. A view's `.base` attribute points to the array that owns the memory; for an array that owns its data, `base` is `None`.

This behaviour is different from Python lists, where a slice is always a copy:

```python
import numpy as np

numbers = [1, 2, 3, 4]
part = numbers[:2]
part[0] = 99
print(numbers)

arr = np.array([1, 2, 3, 4])
part = arr[:2]
part[0] = 99
print(arr)
```

```text
[1, 2, 3, 4]
[99  2  3  4]
```

## What makes a view and what makes a copy

| Operation | Result |
|---|---|
| Basic slice `a[1:4]`, `a[:, 0]`, `a[::2]` | view |
| `reshape`, `.T`, `ravel` (when possible) | view |
| `a.view()` | view |
| Fancy indexing `a[[0, 2]]` | copy |
| Boolean mask `a[a > 0]` | copy |
| `a.copy()`, `flatten()`, `np.array(a)` | copy |
| Arithmetic `a + 1`, `a * 2` | new array |

You can check with `np.shares_memory`:

```python
import numpy as np

a = np.arange(12)
checks = {
    "slice": a[2:6],
    "reshape": a.reshape(3, 4),
    "transpose": a.reshape(3, 4).T,
    "fancy": a[[1, 2, 3]],
    "mask": a[a > 5],
    "copy": a.copy(),
    "math": a + 0,
}
for name, result in checks.items():
    print(f"{name:10} shares memory: {np.shares_memory(a, result)}")
```

```text
slice      shares memory: True
reshape    shares memory: True
transpose  shares memory: True
fancy      shares memory: False
mask       shares memory: False
copy       shares memory: False
math       shares memory: False
```

## Reshape gives a view

Because `reshape` usually returns a view, changing the reshaped array changes the original:

```python
import numpy as np

flat = np.zeros(6, dtype=int)
grid = flat.reshape(2, 3)
grid[1, 2] = 7
print(flat)
```

```text
[0 0 0 0 0 7]
```

The element at row 1, column 2 of the grid is element 5 of the flat array, and both see the change.

## Why views are useful

Views are not just a trap; they are a feature. Because no data is copied, slicing and reshaping are instant, even on huge arrays, and you can update part of an array through a view:

```python
import numpy as np

image = np.zeros((4, 6), dtype=int)
top_left = image[:2, :3]
top_left += 5
right_column = image[:, -1]
right_column[:] = 9
print(image)
```

```text
[[5 5 5 0 0 9]
 [5 5 5 0 0 9]
 [0 0 0 0 0 9]
 [0 0 0 0 0 9]]
```

Naming a region with a view and then working on it keeps code readable without any copying.

## Copies when you change a selection

Fancy and boolean indexing make **copies**, which means that changing the result does not change the original:

```python
import numpy as np

scores = np.array([40, 75, 30, 90])
low = scores[scores < 50]
low += 10
print(scores, low)
```

```text
[40 75 30 90] [50 40]
```

If you want to change the original, assign through the mask directly instead of through a variable:

```python
import numpy as np

scores = np.array([40, 75, 30, 90])
scores[scores < 50] += 10
print(scores)
```

```text
[50 75 40 90]
```

The rule of thumb: `a[mask] = ...` and `a[mask] += ...` change `a`; `b = a[mask]` gives you a separate copy.

## Functions that change their input

A function that receives an array gets the **same** array, not a copy. If it changes the array in place, the caller sees the change:

```python
import numpy as np

def normalise_in_place(values):
    values -= values.min()
    values /= values.max()

def normalised(values):
    shifted = values - values.min()
    return shifted / shifted.max()

data = np.array([10.0, 20.0, 30.0])
result = normalised(data)
print(data, result)
normalise_in_place(data)
print(data)
```

```text
[10. 20. 30.] [0.  0.5 1. ]
[0.  0.5 1. ]
```

`normalised` builds new arrays with `-` and `/`, so the input is safe. `normalise_in_place` uses `-=` and `/=`, which change the array the caller passed. Both styles are useful; say which one a function uses in its name or docstring. When calling a function that might change its input, pass `data.copy()` to protect the original.

## Memory: keeping a big array alive

A view keeps the **whole** original array in memory, even if it only looks at a tiny part. If you keep a small slice of a huge array and throw the big array away, copy the slice so the big one can be freed:

```python
import numpy as np

big = np.zeros(10_000_000)
small_view = big[:10]
small_copy = big[:10].copy()
print(small_view.base is big, small_copy.base is None)
print(small_copy.nbytes, "bytes kept by the copy")
```

```text
True True
80 bytes kept by the copy
```

## Common mistakes

- **Assuming `b = a` copies.** It does not; use `a.copy()`.
- **Changing a slice** and being surprised the original changed.
- **Changing a masked copy** (`low = a[a < 50]; low += 10`) and expecting the original to change.
- **Writing functions that silently change their input.** Return new arrays, or document in-place changes.
- **Keeping tiny views of huge arrays**, which keeps the huge array in memory.

## Summary

- Assignment creates another name, not a copy.
- Basic slices, `reshape`, `.T` and `ravel` usually return **views** sharing memory with the original.
- Fancy indexing, boolean masks, `copy()` and `flatten()` return **copies**.
- Check with `np.shares_memory(a, b)` or `b.base`.
- Change data in place with `a[mask] = ...`; protect inputs with `.copy()`.
