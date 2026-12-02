---
title: Pandas Series
summary: One labelled column of data - create a Series, use its index, do maths on whole columns and filter values.
chapter: Getting started
minutes: 12
quiz:
  - q: "What is a Series?"
    kind: single
    options: ["A table with many columns", "One column of values with a label for each value", "A list of DataFrames"]
    correct: [1]
    explain: "A Series is a one-dimensional array of values with an index."
  - q: "With `s = pd.Series([10, 20, 30], index=[\"a\", \"b\", \"c\"])`, what is `s[\"b\"]`?"
    kind: single
    options: ["10", "20", "\"b\"", "An error"]
    correct: [1]
    explain: "Square brackets with a label return the value stored under that label."
  - q: "What does `s * 2` do to a Series?"
    kind: single
    options: ["Repeats the Series twice", "Multiplies every value by 2", "Raises an error"]
    correct: [1]
    explain: "Arithmetic on a Series is applied to every value (vectorised)."
  - q: "What happens when you add two Series with different labels?"
    kind: single
    options: ["They are matched by position", "They are matched by label; unmatched labels give NaN", "An error"]
    correct: [1]
    explain: "Pandas aligns on the index. A label present in only one Series produces NaN."
  - q: "Which property gives the type of the values in a Series?"
    kind: single
    options: ["s.type", "s.dtype", "s.kind", "s.values"]
    correct: [1]
    explain: "dtype describes the type of the stored values, such as int64 or float64."
---
A **Series** is Pandas' one-dimensional data structure: a single column of values, where every value has a **label**. If you know Python lists and dictionaries, a Series is like a mixture of both: it keeps values **in order** like a list, and lets you look them up **by label** like a dictionary. Every column of a DataFrame is a Series, so understanding Series makes everything else in Pandas easier.

## Creating a Series

The simplest way is from a list:

```python
import pandas as pd

scores = pd.Series([72, 88, 95, 61])
print(scores)
```

```text
0    72
1    88
2    95
3    61
dtype: int64
```

There are three parts to what you see:

- The **values**: 72, 88, 95, 61.
- The **index** on the left: 0, 1, 2, 3. Without other instructions, Pandas numbers the rows from 0.
- The **dtype** at the bottom: the type of the values, here 64-bit integers.

You can give your own labels with `index=`, and a name with `name=`:

```python
import pandas as pd

scores = pd.Series([72, 88, 95, 61], index=["Amina", "Bilal", "Chen", "Dara"], name="score")
print(scores)
```

```text
Amina    72
Bilal    88
Chen     95
Dara     61
Name: score, dtype: int64
```

A dictionary turns into a Series directly: the keys become the index.

```python
import pandas as pd

population = pd.Series({"Karachi": 17.2, "Lahore": 13.1, "Faisalabad": 3.7})
print(population)
```

```text
Karachi       17.2
Lahore        13.1
Faisalabad     3.7
dtype: float64
```

## Looking at a Series

```python
import pandas as pd

scores = pd.Series([72, 88, 95, 61], index=["Amina", "Bilal", "Chen", "Dara"])
print(scores.values)
print(list(scores.index))
print(scores.dtype, len(scores), scores.size)
```

```text
[72 88 95 61]
['Amina', 'Bilal', 'Chen', 'Dara']
int64 4 4
```

`.values` gives the underlying array of numbers, and `.index` the labels.

## Getting values

Use a label with `.loc` and a position with `.iloc`. Being explicit like this avoids confusion when labels are numbers:

```python
import pandas as pd

scores = pd.Series([72, 88, 95, 61], index=["Amina", "Bilal", "Chen", "Dara"])
print(scores.loc["Chen"])
print(scores.iloc[0])
print(scores.iloc[-1])
print(scores.loc[["Amina", "Dara"]])
```

```text
95
72
61
Amina    72
Dara     61
dtype: int64
```

Plain square brackets with a label (`scores["Chen"]`) also work and are very common. Slices work as well. With labels, the end **is included**, which is different from Python lists:

```python
import pandas as pd

scores = pd.Series([72, 88, 95, 61], index=["Amina", "Bilal", "Chen", "Dara"])
print(scores.loc["Bilal":"Chen"])
print(scores.iloc[1:3])
```

```text
Bilal    88
Chen     95
dtype: int64
Bilal    88
Chen     95
dtype: int64
```

## Vectorised maths

Arithmetic and comparisons apply to **every value at once**:

```python
import pandas as pd

prices = pd.Series([100, 250, 80], index=["pen", "bag", "book"])
print(prices * 1.17)
print(prices - 10)
print(prices > 90)
```

```text
pen     117.0
bag     292.5
book     93.6
dtype: float64
pen      90
bag     240
book     70
dtype: int64
pen      True
bag      True
book    False
dtype: bool
```

Compare that with a Python list, where `[100, 250, 80] * 2` would repeat the list. In Pandas you never need a loop to do the same calculation on every value.

## Filtering with conditions

A comparison produces a Series of True and False values (a **boolean mask**). Put it inside square brackets to keep only the True rows:

```python
import pandas as pd

scores = pd.Series([72, 88, 95, 61], index=["Amina", "Bilal", "Chen", "Dara"])
print(scores[scores >= 80])
print(scores[(scores > 65) & (scores < 90)])
```

```text
Bilal    88
Chen     95
dtype: int64
Amina    72
Bilal    88
dtype: int64
```

Combine conditions with `&` (and) and `|` (or), and wrap each condition in brackets. Python's `and` and `or` do not work here.

## Built-in statistics

A Series has methods for the most common summaries:

```python
import pandas as pd

scores = pd.Series([72, 88, 95, 61], index=["Amina", "Bilal", "Chen", "Dara"])
print(scores.sum(), scores.mean(), scores.median())
print(scores.min(), scores.max())
print(scores.idxmax(), scores.idxmin())
print(round(scores.std(), 2))
```

```text
316 79.0 80.0
61 95
Chen Dara
15.38
```

`idxmax()` returns the **label** of the largest value, which is often more useful than the value itself.

## Alignment by label

When you combine two Series, Pandas matches values by **label**, not by position. Labels that appear in only one of them produce `NaN` ("not a number"), Pandas' marker for a missing value:

```python
import pandas as pd

jan = pd.Series({"pens": 120, "books": 30, "bags": 12})
feb = pd.Series({"books": 45, "pens": 100, "maps": 7})
print(jan + feb)
print(jan.add(feb, fill_value=0))
```

```text
bags       NaN
books     75.0
maps       NaN
pens     220.0
dtype: float64
bags      12.0
books     75.0
maps       7.0
pens     220.0
dtype: float64
```

The order of `feb` did not matter: books were added to books. `add(..., fill_value=0)` treats missing labels as 0 instead of producing `NaN`. Alignment prevents a whole class of bugs where data in a different order would otherwise be combined wrongly.

## Changing values

```python
import pandas as pd

stock = pd.Series({"pens": 40, "books": 12, "bags": 0})
stock["books"] = 15
stock["maps"] = 9
print(stock)
print(stock.sort_values(ascending=False))
```

```text
pens     40
books    15
bags      0
maps      9
dtype: int64
pens     40
books    15
maps      9
bags      0
dtype: int64
```

Assigning to a new label adds a value. `sort_values()` returns a sorted copy; the original Series keeps its order.

## Text in a Series

A Series can hold text. Text methods live under `.str`:

```python
import pandas as pd

cities = pd.Series(["  lahore", "KARACHI ", "Multan"])
clean = cities.str.strip().str.title()
print(clean)
print(clean.str.len())
```

```text
0     Lahore
1    Karachi
2     Multan
dtype: str
0    6
1    7
2    6
dtype: int64
```

In Pandas 3, text columns have the dtype `str`. In Pandas 2 they show as `object`.

## Common mistakes

- **Using `and`/`or` in filters.** Use `&`/`|` and brackets around each condition.
- **Forgetting that label slices include the end**, unlike list slices and `.iloc`.
- **Mixing up labels and positions** when the index is made of numbers. Use `.loc` for labels and `.iloc` for positions.
- **Being surprised by NaN after combining Series.** Check that the labels match, or use `fill_value`.

## Summary

- A Series is one column of values with an index of labels and a dtype.
- Create it from a list (default index 0, 1, 2, ...) or a dictionary (keys become labels).
- `.loc[label]` and `.iloc[position]` get values; label slices include the end.
- Maths and comparisons are vectorised; boolean masks filter values.
- `sum`, `mean`, `median`, `max`, `idxmax` and friends summarise data.
- Operations between Series align on labels; missing matches give `NaN`.
