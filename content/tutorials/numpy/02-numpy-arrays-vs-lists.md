---
title: Arrays versus Python lists
summary: How arrays differ from lists - one type, fixed size, element-wise maths, speed and memory - and when to use each, with a timing comparison.
chapter: Getting started
minutes: 9
quiz:
  - q: "What happens with `np.array([1, 2.5, 3])`?"
    kind: single
    options: ["An error", "Every element becomes a float", "Each element keeps its own type"]
    correct: [1]
    explain: "An array has one type, so NumPy picks one that fits everything: float64."
  - q: "What does `+` do with two lists, and with two arrays?"
    kind: single
    options: ["Adds element by element in both cases", "Lists are joined end to end; arrays are added element by element", "Both join"]
    correct: [1]
    explain: "[1, 2] + [3, 4] is [1, 2, 3, 4]; with arrays it is [4 6]."
  - q: "Why is appending to an array in a loop slow?"
    kind: single
    options: ["Arrays have a fixed size, so np.append builds a new array every time", "Arrays cannot be appended to at all", "It is not slow"]
    correct: [0]
    explain: "Collect values in a list, then convert once with np.array."
  - q: "When is a Python list the better choice?"
    kind: single
    options: ["Millions of numbers for maths", "A small, changing collection of mixed items such as names and settings", "Images"]
    correct: [1]
    explain: "Lists are flexible and cheap to grow; arrays are for numeric data."
---
NumPy arrays look a bit like Python lists: both hold a sequence of values, both use square brackets for indexing, and you can loop over both. But they are built for different jobs, and the differences explain almost everything about how NumPy behaves. This page compares them side by side so you know what to expect, and when to reach for each.

## One type for every element

A list can mix anything. An array holds **one** type, and NumPy converts everything to a type that fits all the values:

```python
import numpy as np

print(np.array([1, 2, 3]).dtype)
print(np.array([1, 2.5, 3]))
print(np.array([1, 2.5, 3]).dtype)
print(np.array([1, "two", 3]))
```

```text
int64
[1.  2.5 3. ]
float64
['1' 'two' '3']
```

- Whole numbers become `int64`.
- One float turns them all into `float64` (`1.` is how NumPy prints the float 1.0).
- One string turns everything into **text** (NumPy's Unicode string type, shown as `<U21` if you print the `dtype`), and maths no longer works. That is a common surprise when reading messy data.

## Operators mean different things

The same operator can do completely different things:

```python
import numpy as np

a_list = [1, 2, 3]
b_list = [10, 20, 30]
print(a_list + b_list)
print(a_list * 2)

a = np.array(a_list)
b = np.array(b_list)
print(a + b)
print(a * 2)
print(a * b)
print(a ** 2)
print(a > 1)
```

```text
[1, 2, 3, 10, 20, 30]
[1, 2, 3, 1, 2, 3]
[11 22 33]
[2 4 6]
[10 40 90]
[1 4 9]
[False  True  True]
```

With lists, `+` joins and `*` repeats. With arrays, every operator works **element by element**: matching positions are combined. Comparisons also work element by element and give an array of `True` and `False`, which is the basis of filtering.

## Fixed size

A list grows cheaply with `append`. An array has a fixed size; `np.append` does exist, but it builds a brand-new array every time:

```python
import numpy as np

values = np.array([1, 2, 3])
longer = np.append(values, 4)
print(values, longer)
print(values is longer)
```

```text
[1 2 3] [1 2 3 4]
False
```

The original array is unchanged and a new one was created. In a loop that is very slow, because everything is copied on every pass. The fast pattern is to collect values in a **list** and convert once at the end:

```python
import numpy as np

readings = []
for hour in range(5):
    readings.append(hour * 1.5)
readings = np.array(readings)
print(readings, readings.dtype)
```

```text
[0.  1.5 3.  4.5 6. ] float64
```

Even better is to avoid the loop entirely and create the array directly, for example `np.arange(5) * 1.5`, as the next pages show.

## Speed

Here is a timing test: square one million numbers with a list comprehension and with an array. The exact times depend on the computer, so the example prints only whether NumPy was faster and roughly by how much:

```python
import time
import numpy as np

numbers = list(range(1_000_000))
arr = np.arange(1_000_000)

def best_time(task):
    times = []
    for _ in range(3):
        start = time.perf_counter()
        task()
        times.append(time.perf_counter() - start)
    return min(times)

list_time = best_time(lambda: [n * n for n in numbers])
numpy_time = best_time(lambda: arr * arr)
print("same result:", [n * n for n in numbers][-1] == (arr * arr)[-1])
print("NumPy faster:", numpy_time < list_time)
```

```text
same result: True
NumPy faster: True
```

Each version runs three times and the fastest run counts, which smooths out noise from other programs. Print `list_time / numpy_time` to see the speed-up on your own machine.

On a typical laptop NumPy is 20 to 100 times faster for simple maths like this, and the gap grows with more complex calculations. Ten minutes of list loops can become a few seconds of NumPy.

## Memory

Arrays also use far less memory. Each Python integer is a full object (28 bytes or more) plus an 8-byte reference in the list; in an `int64` array each number takes exactly 8 bytes:

```python
import sys
import numpy as np

numbers = list(range(1000))
list_bytes = sys.getsizeof(numbers) + sum(sys.getsizeof(n) for n in numbers)
arr = np.arange(1000)
print("list: about", list_bytes // 1000, "KB")
print("array:", arr.nbytes // 1000, "KB")
print("int8 array:", arr.astype(np.int8).nbytes // 1000, "KB")
```

```text
list: about 36 KB
array: 8 KB
int8 array: 1 KB
```

Smaller types such as `int8` or `float32` save even more, which matters for large datasets and images (data types page).

## Several dimensions

A list of lists is only a list containing other lists; nothing guarantees the rows have the same length, and selecting a column needs a loop. An array is a true grid:

```python
import numpy as np

table = [[1, 2, 3], [4, 5, 6]]
print([row[1] for row in table])

grid = np.array(table)
print(grid[:, 1])
print(grid.T)
print(grid.sum(axis=0))
```

```text
[2, 5]
[2 5]
[[1 4]
 [2 5]
 [3 6]]
[5 7 9]
```

`grid[:, 1]` selects column 1 in one step, `.T` swaps rows and columns, and `sum(axis=0)` adds down the columns. These operations are what make NumPy ideal for tables, matrices and images.

## Converting between them

Moving between lists and arrays is easy:

```python
import numpy as np

arr = np.array([1.5, 2.5, 3.5])
back = arr.tolist()
print(back, type(back).__name__, type(back[0]).__name__)
print(list(arr)[0], type(list(arr)[0]).__name__)
```

```text
[1.5, 2.5, 3.5] list float
1.5 float64
```

Use `tolist()` to get ordinary Python numbers, for example before saving to JSON. `list(arr)` gives a list of NumPy scalar objects instead, which is rarely what you want.

## When to use which

| Use a list when | Use an array when |
|---|---|
| The items are mixed (names, settings, objects) | The items are all numbers |
| The collection changes size often | The size is known or changes rarely |
| You have tens or hundreds of items | You have thousands to millions |
| You mostly store and loop | You calculate: sums, averages, maths |

Real programs use both: lists to collect and organise, arrays to calculate.

## Common mistakes

- **Expecting `+` to join arrays**: use `np.concatenate`.
- **Mixing text into numeric data**, which turns the whole array into strings.
- **Calling `np.append` in a loop**: collect in a list, then convert.
- **Writing Python loops over arrays** for maths that a single vectorised expression can do.

## Summary

- Arrays hold one type; mixed values are converted to a type that fits all.
- Operators work element by element on arrays, but join or repeat lists.
- Arrays have a fixed size: build them in one go, or collect in a list first.
- Arrays are much faster and smaller than lists for numeric data.
- Use lists for flexible collections and arrays for numbers and calculations.
