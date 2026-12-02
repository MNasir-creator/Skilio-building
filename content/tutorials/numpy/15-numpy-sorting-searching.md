---
title: Sorting, ranking and searching
summary: Sort arrays and tables, get sort order with argsort, find the top n values quickly, look up positions in sorted data with searchsorted, and work with unique values and sets.
chapter: Computing
minutes: 10
quiz:
  - q: "What is the difference between np.sort(a) and a.sort()?"
    kind: single
    options: ["None", "np.sort returns a sorted copy; a.sort() sorts a in place and returns None", "a.sort() sorts descending"]
    correct: [1]
    explain: "Use np.sort to keep the original order."
  - q: "What does argsort return?"
    kind: single
    options: ["The sorted values", "The positions that would sort the array", "The rank of each value"]
    correct: [1]
    explain: "a[np.argsort(a)] gives the sorted array."
  - q: "How do you sort in descending order?"
    kind: single
    options: ["np.sort(a, reverse=True)", "np.sort(a)[::-1]", "np.sort(-a)"]
    correct: [1]
    explain: "NumPy has no reverse flag; reverse the sorted result (or sort -a for numbers)."
  - q: "What does `np.searchsorted([10, 20, 30], 25)` return?"
    kind: single
    options: ["1", "2", "25"]
    correct: [1]
    explain: "25 would be inserted at position 2 to keep the array sorted."
  - q: "How do you sort the rows of a table by its second column?"
    kind: single
    options: ["np.sort(t, axis=1)", "t[t[:, 1].argsort()]", "t.sort(1)"]
    correct: [1]
    explain: "argsort the column and use the order to index the rows."
---
Sorting answers questions such as "who scored highest?", "what are the five cheapest products?" and "what is the median?". NumPy sorts very fast, but the most useful tool is often not the sorted values themselves but the **sort order**: the list of positions that would sort the data. With it you can sort one array by another, sort the rows of a table by a column, or rank items. This page also covers searching sorted data and working with unique values.

## Sorting values

`np.sort` returns a **sorted copy**; the method `a.sort()` sorts **in place** and returns `None`:

```python
import numpy as np

scores = np.array([72, 95, 64, 88, 79])
print(np.sort(scores))
print(scores)
scores.sort()
print(scores)
```

```text
[64 72 79 88 95]
[72 95 64 88 79]
[64 72 79 88 95]
```

There is no `reverse` option. For descending order, reverse the result:

```python
import numpy as np

scores = np.array([72, 95, 64, 88, 79])
print(np.sort(scores)[::-1])
print(-np.sort(-scores))
```

```text
[95 88 79 72 64]
[95 88 79 72 64]
```

Text sorts alphabetically, with capital letters before lowercase ones:

```python
import numpy as np

names = np.array(["chen", "Amina", "bilal", "Dara"])
print(np.sort(names))
print(names[np.argsort(np.char.lower(names))])
```

```text
['Amina' 'Dara' 'bilal' 'chen']
['Amina' 'bilal' 'chen' 'Dara']
```

The second line sorts case-insensitively using the order of the lowercased names, the `argsort` technique explained next.

## argsort: the order, not the values

`np.argsort` returns the **positions** that would put the array in order:

```python
import numpy as np

scores = np.array([72, 95, 64, 88])
order = np.argsort(scores)
print(order)
print(scores[order])
```

```text
[2 0 3 1]
[64 72 88 95]
```

Position 2 (64) comes first, then 0 (72), then 3 (88), then 1 (95). Using `order` as a fancy index gives the sorted values. The real power is applying the same order to **other** arrays:

```python
import numpy as np

names = np.array(["Amina", "Bilal", "Chen", "Dara"])
scores = np.array([72, 95, 64, 88])
order = np.argsort(scores)[::-1]
for place, i in enumerate(order, start=1):
    print(place, names[i], scores[i])
```

```text
1 Bilal 95
2 Dara 88
3 Amina 72
4 Chen 64
```

The names follow their scores, so the two arrays stay aligned.

### Sorting a table by a column

The same idea sorts the rows of a 2D table by one column:

```python
import numpy as np

# columns: product id, units sold, price
products = np.array([
    [101, 30, 4.0],
    [102, 120, 1.5],
    [103, 7, 25.0],
    [104, 45, 2.0],
])
by_units = products[products[:, 1].argsort()[::-1]]
print(by_units)
revenue = products[:, 1] * products[:, 2]
print(products[revenue.argsort()[::-1], 0])
```

```text
[[102.  120.    1.5]
 [104.   45.    2. ]
 [101.   30.    4. ]
 [103.    7.   25. ]]
[102. 103. 101. 104.]
```

The whole table is stored as floats because one column has decimals, so the IDs print as `102.` and so on. The last line ranks the product IDs by revenue, a value computed on the fly. Note that `np.sort(products, axis=0)` would sort each column **independently**, scrambling the rows; that is almost never what you want for a table.

### Sorting by several keys

`np.lexsort` sorts by several keys. The **last** key is the primary one:

```python
import numpy as np

classes = np.array(["B", "A", "B", "A", "A"])
scores = np.array([80, 90, 95, 70, 90])
names = np.array(["Eman", "Bilal", "Chen", "Dara", "Amina"])
order = np.lexsort((names, -scores, classes))
for i in order:
    print(classes[i], scores[i], names[i])
```

```text
A 90 Amina
A 90 Bilal
A 70 Dara
B 95 Chen
B 80 Eman
```

Here rows are ordered by class, then by score (highest first, using `-scores`), then by name for ties.

## Ranks

A **rank** says each element's place in the order. Applying `argsort` twice gives ranks starting at 0:

```python
import numpy as np

scores = np.array([72, 95, 64, 88])
ranks = scores.argsort().argsort()
print(ranks)
print("place (1 = best):", len(scores) - ranks)
```

```text
[1 3 0 2]
place (1 = best): [3 1 4 2]
```

For ties and other ranking methods, `scipy.stats.rankdata` or Pandas' `rank()` give more control.

## Top n quickly: partition

To find the 3 largest values of a million, fully sorting is wasted work. `np.partition` only guarantees that the element at position k is in its sorted place, with smaller values before it and larger ones after (in any order):

```python
import numpy as np

values = np.array([15, 3, 42, 8, 23, 4, 16, 31])
top3 = np.partition(values, -3)[-3:]
print(np.sort(top3)[::-1])
idx = np.argpartition(values, -3)[-3:]
print(idx[np.argsort(values[idx])[::-1]], values[idx].max())
```

```text
[42 31 23]
[2 7 4] 42
```

`np.argpartition` gives the positions instead. On large arrays this is much faster than a full sort.

## Searching sorted data: searchsorted

`np.searchsorted` finds where values would be **inserted** to keep a sorted array in order. It uses binary search, so it is very fast. A classic use is turning numbers into bands:

```python
import numpy as np

boundaries = np.array([50, 65, 80])
grades = np.array(["F", "C", "B", "A"])
scores = np.array([45, 50, 72, 80, 99, 64])
positions = np.searchsorted(boundaries, scores, side="right")
print(positions)
print(grades[positions])
```

```text
[0 1 2 3 3 1]
['F' 'C' 'B' 'A' 'A' 'C']
```

With `side="right"`, a score equal to a boundary goes into the higher band, so 50 is a C and 80 is an A. (`np.digitize` does the same job, and Pandas' `cut` is the table-friendly version.)

## Unique values and sets

```python
import numpy as np

tags = np.array(["python", "sql", "python", "excel", "sql", "python"])
print(np.unique(tags))
values, counts = np.unique(tags, return_counts=True)
print(dict(zip(values.tolist(), counts.tolist())))
a = np.array([1, 2, 3, 4])
b = np.array([3, 4, 5])
print(np.intersect1d(a, b), np.union1d(a, b), np.setdiff1d(a, b))
print(np.isin(a, b))
```

```text
['excel' 'python' 'sql']
{'excel': 1, 'python': 3, 'sql': 2}
[3 4] [1 2 3 4 5] [1 2]
[False False  True  True]
```

`np.unique` returns sorted unique values; with `return_counts=True` it also counts them. The set functions work on whole arrays: values in both, in either, and in the first but not the second.

## Common mistakes

- **Writing `a = a.sort()`**, which sets `a` to `None`. Use `a = np.sort(a)` or call `a.sort()` alone.
- **Sorting each column of a table separately** with `np.sort(t, axis=0)`, which breaks the rows apart.
- **Looking for `reverse=True`**: reverse with `[::-1]`.
- **Fully sorting to get the top few**: use `partition` or `argpartition` on big arrays.
- **Calling `searchsorted` on unsorted data**: the input must be sorted.

## Summary

- `np.sort` returns a sorted copy; `a.sort()` sorts in place; reverse with `[::-1]`.
- `argsort` gives the sort order, which sorts other arrays and table rows consistently.
- `lexsort` sorts by several keys; `argsort().argsort()` gives ranks.
- `partition` and `argpartition` find the top n without a full sort.
- `searchsorted` finds positions in sorted data; `unique` and the set functions handle distinct values.
