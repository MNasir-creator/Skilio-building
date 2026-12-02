---
title: Fancy indexing with lists of positions
summary: Pick elements, rows and columns in any order with arrays of indexes, reorder and repeat data, look up values, and update several positions at once.
chapter: Arrays
minutes: 9
quiz:
  - q: "What does `a[[0, 2, 4]]` return?"
    kind: single
    options: ["Elements 0 to 4", "The elements at positions 0, 2 and 4", "An error"]
    correct: [1]
    explain: "An index array picks exactly those positions, in that order."
  - q: "Does fancy indexing return a view or a copy?"
    kind: single
    options: ["A view, like slicing", "A copy"]
    correct: [1]
    explain: "Changing the result does not change the original array."
  - q: "What does `m[[0, 1], [2, 3]]` pick from a 2D array?"
    kind: single
    options: ["A 2x2 block", "Two elements: (0, 2) and (1, 3)", "Rows 0-1 and columns 2-3"]
    correct: [1]
    explain: "The index arrays are paired up element by element."
  - q: "How do you select rows 0 and 2 and columns 1 and 3 as a 2x2 block?"
    kind: single
    options: ["m[[0, 2], [1, 3]]", "m[np.ix_([0, 2], [1, 3])]", "m[0:2, 1:3]"]
    correct: [1]
    explain: "np.ix_ builds the combinations of rows and columns."
---
Slices select regular ranges and masks select by condition. The third way to pick data is **fancy indexing**: pass an array (or list) of index positions, and NumPy returns the elements at those positions, in that order. It lets you reorder data, repeat elements, pick an arbitrary set of rows, and translate codes into values with a lookup table. It is also what `argsort` results are designed for, as you will see on the sorting page.

## Picking elements by position

```python
import numpy as np

letters = np.array(["a", "b", "c", "d", "e", "f"])
print(letters[[0, 2, 4]])
print(letters[[5, 0, 3]])
print(letters[[1, 1, 1, 0]])
idx = np.array([-1, -2])
print(letters[idx])
```

```text
['a' 'c' 'e']
['f' 'a' 'd']
['b' 'b' 'b' 'a']
['f' 'e']
```

Notice three things:

- The result follows the **order** of the indexes, not the original order.
- An index can appear **more than once**, repeating that element.
- Negative indexes work as usual.

The result always has the shape of the index array. A 2D index array gives a 2D result:

```python
import numpy as np

values = np.array([10, 20, 30, 40])
print(values[np.array([[0, 1], [3, 3]])])
```

```text
[[10 20]
 [40 40]]
```

## Reordering data

Fancy indexing is the natural way to put data in a new order. Here a ranking array orders the names from best to worst score:

```python
import numpy as np

names = np.array(["Amina", "Bilal", "Chen", "Dara"])
scores = np.array([72, 95, 64, 88])
ranking = np.argsort(scores)[::-1]
print(ranking)
print(names[ranking])
print(scores[ranking])
```

```text
[1 3 0 2]
['Bilal' 'Dara' 'Amina' 'Chen']
[95 88 72 64]
```

`np.argsort` returns the positions that would sort the array; reversing them gives highest first. Because the same index array is applied to `names` and `scores`, the two stay aligned.

## Lookup tables

A small array can act as a lookup table: use codes as indexes to translate them into values. This is fast even for millions of codes:

```python
import numpy as np

grade_names = np.array(["F", "D", "C", "B", "A"])
grade_codes = np.array([4, 2, 0, 3, 4, 1])
print(grade_names[grade_codes])

prices = np.array([1.5, 4.0, 25.0])
product_ids = np.array([0, 2, 1, 0, 0, 2])
print(prices[product_ids])
print("revenue:", prices[product_ids].sum())
```

```text
['A' 'C' 'F' 'B' 'A' 'D']
[ 1.5 25.   4.   1.5  1.5 25. ]
revenue: 58.5
```

The second example looks up the price of each sold item and adds them up, without a dictionary or a loop.

## Rows and columns of 2D arrays

With one index array, fancy indexing selects **rows**:

```python
import numpy as np

table = np.arange(20).reshape(5, 4)
print(table[[0, 3, 4]])
print(table[:, [3, 0]])
```

```text
[[ 0  1  2  3]
 [12 13 14 15]
 [16 17 18 19]]
[[ 3  0]
 [ 7  4]
 [11  8]
 [15 12]
 [19 16]]
```

The second line keeps every row but picks columns 3 and 0, in that order: a quick way to reorder or select columns.

### Pairs of indexes

With **two** index arrays, NumPy pairs them up element by element: the first gives row numbers and the second column numbers:

```python
import numpy as np

table = np.arange(20).reshape(5, 4)
rows = np.array([0, 2, 4])
cols = np.array([1, 3, 0])
print(table[rows, cols])
print(table[np.arange(4), np.arange(4)])
```

```text
[ 1 11 16]
[ 0  5 10 15]
```

This picks the elements at (0, 1), (2, 3) and (4, 0). The second line picks the diagonal (0, 0), (1, 1), (2, 2), (3, 3).

A typical use is picking one value per row, such as each student's score in the subject they chose:

```python
import numpy as np

scores = np.array([
    [70, 85, 90],
    [60, 75, 80],
    [88, 92, 79],
])
chosen_subject = np.array([2, 0, 1])
print(scores[np.arange(3), chosen_subject])
best_subject = scores.argmax(axis=1)
print(best_subject, scores[np.arange(3), best_subject])
```

```text
[90 60 92]
[2 2 1] [90 80 92]
```

### A block of chosen rows and columns: np.ix_

If you want **every combination** of some rows and some columns (a block), pairing is not what you want. `np.ix_` builds the combinations:

```python
import numpy as np

table = np.arange(20).reshape(5, 4)
print(table[[0, 2], [1, 3]])
print(table[np.ix_([0, 2], [1, 3])])
```

```text
[ 1 11]
[[ 1  3]
 [ 9 11]]
```

The first gives 2 elements (pairs); the second gives a 2 × 2 block of rows 0 and 2 and columns 1 and 3.

## Changing values

Fancy indexes work on the left of `=` too:

```python
import numpy as np

seats = np.zeros(10, dtype=int)
seats[[1, 4, 7]] = 1
print(seats)
grid = np.zeros((3, 3), dtype=int)
grid[[0, 1, 2], [2, 1, 0]] = 5
print(grid)
```

```text
[0 1 0 0 1 0 0 1 0 0]
[[0 0 5]
 [0 5 0]
 [5 0 0]]
```

### Repeated indexes when adding

There is one trap. With a repeated index, `+=` adds only **once**, because the assignment happens once per unique position. To count every occurrence, use `np.add.at`:

```python
import numpy as np

counts = np.zeros(4, dtype=int)
votes = np.array([0, 2, 2, 3, 2])
counts[votes] += 1
print(counts)
counts = np.zeros(4, dtype=int)
np.add.at(counts, votes, 1)
print(counts)
print(np.bincount(votes, minlength=4))
```

```text
[1 0 1 1]
[1 0 3 1]
[1 0 3 1]
```

Option 2 got three votes, but the first version recorded only one. `np.add.at` counts correctly, and for simple counting `np.bincount` does it in one step.

## Copies, not views

Unlike slices, fancy indexing always returns a **copy**:

```python
import numpy as np

data = np.array([1, 2, 3, 4])
picked = data[[0, 1]]
picked[0] = 99
print(data)
sliced = data[0:2]
sliced[0] = 99
print(data)
```

```text
[1 2 3 4]
[99  2  3  4]
```

Changing `picked` did not touch `data`, but changing the slice did.

## Common mistakes

- **Expecting `m[[0, 2], [1, 3]]` to give a block**: it pairs indexes. Use `np.ix_`.
- **Using `+=` with repeated indexes** to count: use `np.add.at` or `np.bincount`.
- **Indexes out of range** raise `IndexError`; check codes before using them as lookups.
- **Assuming the result is a view** and expecting changes to reach the original.

## Summary

- `a[[i, j, k]]` picks elements at those positions, in that order, with repeats allowed.
- Index arrays reorder data (with `argsort`) and act as lookup tables for codes.
- On 2D arrays, one index array selects rows; two arrays are paired into (row, column) positions.
- `np.ix_` selects a block of chosen rows and columns.
- Fancy indexing returns a copy; use `np.add.at` when indexes repeat.
