---
title: Writing fast code - vectorisation
summary: Measure speed, replace Python loops with array operations step by step, vectorise conditions and running calculations, avoid hidden copies, and know when a loop is fine.
chapter: Applied NumPy
minutes: 11
quiz:
  - q: "What does vectorising code mean?"
    kind: single
    options: ["Using more variables", "Replacing loops over elements with operations on whole arrays", "Drawing vectors"]
    correct: [1]
    explain: "Whole-array operations run in compiled code instead of the Python interpreter."
  - q: "Which is usually fastest for applying a formula to a million values?"
    kind: single
    options: ["A for loop", "A list comprehension", "A NumPy expression on the array"]
    correct: [2]
    explain: "The NumPy expression runs one compiled loop."
  - q: "Does np.vectorize make a Python function fast?"
    kind: single
    options: ["Yes, as fast as real ufuncs", "No, it is a convenience wrapper that still calls the function once per element"]
    correct: [1]
    explain: "It makes code tidier, not faster."
  - q: "How do you vectorise an if/else inside a loop?"
    kind: single
    options: ["np.where or a boolean mask", "A while loop", "It cannot be done"]
    correct: [0]
    explain: "Compute both outcomes as arrays and choose with np.where."
---
NumPy is fast only when you let it be. If you loop over an array element by element in Python, you lose almost all of its speed; if you express the calculation as operations on whole arrays, NumPy runs it in compiled code, often 10 to 100 times faster. Writing code this way is called **vectorisation**. This page shows how to measure speed, then rewrites typical loops step by step, so you can recognise and fix slow code in your own projects.

## Measuring speed

Before optimising, measure. `time.perf_counter` gives precise timings; running the code a few times and taking the fastest run reduces noise:

```python
import time
import numpy as np

def best_time(task, repeats=3):
    times = []
    for _ in range(repeats):
        start = time.perf_counter()
        task()
        times.append(time.perf_counter() - start)
    return min(times)

values = np.arange(200_000, dtype=float)
loop = best_time(lambda: [v * 2 + 1 for v in values])
vector = best_time(lambda: values * 2 + 1)
print("vectorised is faster:", vector < loop)
print("at least 3x faster:", loop / vector > 3)
```

```text
vectorised is faster: True
at least 3x faster: True
```

On a typical laptop the vectorised version is 30 to 100 times faster. The exact numbers depend on the machine, so these examples print comparisons rather than times. In Jupyter, `%timeit expression` does the measuring for you.

## Why loops are slow

In a Python loop, every single step goes through the interpreter: fetch the element, create a Python number object, check its type, look up the `*` operation, create another object for the result, and so on. A vectorised operation does that bookkeeping **once** for the whole array, then runs a tight compiled loop over raw numbers in memory.

## Step by step: rewriting loops

### 1. A formula applied to each element

```python
import numpy as np

celsius = np.array([12.0, 18.5, 25.0, 31.2])

# loop version
fahrenheit = np.empty_like(celsius)
for i in range(len(celsius)):
    fahrenheit[i] = celsius[i] * 9 / 5 + 32

# vectorised version
fahrenheit_v = celsius * 9 / 5 + 32
print(np.allclose(fahrenheit, fahrenheit_v), fahrenheit_v)
```

```text
True [53.6  65.3  77.   88.16]
```

The rule: if the loop body only does maths on `x[i]`, write the same maths on `x`.

### 2. An if/else inside the loop

Compute the outcome for every element and choose with `np.where` (or a mask):

```python
import numpy as np

orders = np.array([40.0, 120.0, 75.0, 300.0, 99.0])

# loop version
shipping = []
for total in orders:
    if total >= 100:
        shipping.append(0.0)
    else:
        shipping.append(5.0)

# vectorised version
shipping_v = np.where(orders >= 100, 0.0, 5.0)
print(shipping, shipping_v)
```

```text
[5.0, 0.0, 5.0, 0.0, 5.0] [5. 0. 5. 0. 5.]
```

### 3. Accumulating a total with a condition

```python
import numpy as np

scores = np.array([45, 78, 92, 61, 38, 85])

# loop version
total = 0
count = 0
for s in scores:
    if s >= 50:
        total += s
        count += 1
average_loop = total / count

# vectorised version
passed = scores[scores >= 50]
print(average_loop, passed.mean())
```

```text
79.0 79.0
```

Filter with a mask, then aggregate.

### 4. Values that depend on the previous one

Running totals look inherently sequential, but many have built-in vectorised versions:

```python
import numpy as np

deposits = np.array([100, -20, 50, -30, 80])

# loop version
balance = []
running = 0
for d in deposits:
    running += int(d)
    balance.append(running)

# vectorised version
print(balance, np.cumsum(deposits))
growth = np.array([1.10, 1.05, 0.90])
print((1000 * np.cumprod(growth)).round(2))
```

```text
[100, 80, 130, 100, 180] [100  80 130 100 180]
[1100.  1155.  1039.5]
```

`cumsum`, `cumprod`, `np.maximum.accumulate` and `np.diff` cover most running calculations.

### 5. Nested loops over pairs

Double loops over all pairs usually become **broadcasting**:

```python
import numpy as np

points = np.array([[0.0, 0.0], [3.0, 4.0], [6.0, 8.0]])
n = len(points)

# loop version
dist = np.zeros((n, n))
for i in range(n):
    for j in range(n):
        dist[i, j] = np.sqrt(((points[i] - points[j]) ** 2).sum())

# vectorised version
diff = points[:, None, :] - points[None, :, :]
dist_v = np.sqrt((diff ** 2).sum(axis=-1))
print(np.allclose(dist, dist_v))
print(dist_v)
```

```text
True
[[ 0.  5. 10.]
 [ 5.  0.  5.]
 [10.  5.  0.]]
```

### 6. Counting by category

Counting or summing per category in a loop becomes `np.bincount` (or `np.unique`):

```python
import numpy as np

product_ids = np.array([0, 2, 1, 0, 2, 2, 1])
revenue = np.array([10.0, 25.0, 4.0, 12.0, 25.0, 30.0, 6.0])

# loop version
totals = {}
for pid, r in zip(product_ids, revenue):
    totals[int(pid)] = totals.get(int(pid), 0) + float(r)

# vectorised version
print(totals)
print(np.bincount(product_ids, weights=revenue))
```

```text
{0: 22.0, 2: 80.0, 1: 10.0}
[22. 10. 80.]
```

`bincount` with `weights` sums the revenue for each product ID in one call; for text categories, Pandas' `groupby` is the tool.

## np.vectorize is not magic

`np.vectorize` wraps an ordinary Python function so it accepts arrays. It is convenient, but it still calls your function once per element, so it is about as slow as a loop:

```python
import numpy as np

def grade(score):
    if score >= 80:
        return "A"
    if score >= 60:
        return "B"
    return "C"

scores = np.array([85, 62, 40, 91])
print(np.vectorize(grade)(scores))
print(np.select([scores >= 80, scores >= 60], ["A", "B"], default="C"))
```

```text
['A' 'B' 'C' 'A']
['A' 'B' 'C' 'A']
```

Both give the same result, but on large arrays `np.select` is far faster. Use `np.vectorize` for tidy code on small data, not for speed.

## Hidden costs: temporary arrays

Each operation in an expression creates a temporary array. For huge arrays, in-place operations avoid extra memory:

```python
import numpy as np

x = np.arange(5, dtype=float)
result = x * 2
result += 1
result **= 2
print(result, np.allclose(result, (x * 2 + 1) ** 2))
```

```text
[ 1.  9. 25. 49. 81.] True
```

`(x * 2 + 1) ** 2` creates three temporary arrays; the in-place version reuses one. This matters only for very large arrays; prefer readable code otherwise.

Also avoid growing arrays in a loop (`np.append`, `np.concatenate` each time), because every call copies everything. Collect pieces in a list and join once.

## When a loop is fine

Vectorisation is not always possible or worth it:

- **Tiny arrays** (a few dozen elements): the difference is microseconds.
- **Genuinely sequential logic** where each step depends on complex earlier results, such as the queue simulation on the random numbers page. Loop over time steps, but vectorise inside each step where you can.
- **Readability**: a clear loop that runs once is better than a clever, unreadable one-liner.

For heavy sequential loops, tools such as Numba compile Python loops to fast machine code, but they are beyond this course.

## A checklist for slow code

1. Is there a Python `for` loop over array elements? Replace maths with whole-array expressions.
2. An `if` inside the loop? Use `np.where`, `np.select` or masks.
3. A running total? Use `cumsum`, `cumprod` or `accumulate`.
4. Nested loops over pairs? Use broadcasting.
5. Totals per category? Use `bincount`, `unique` or Pandas `groupby`.
6. Growing an array? Collect in a list, join once.

## Summary

- Vectorised operations run in compiled code and are often 10 to 100 times faster than Python loops.
- Measure with `time.perf_counter` (or `%timeit`) before and after changes.
- Replace formulas, conditions, running totals, pair loops and category totals with array operations.
- `np.vectorize` is for convenience, not speed.
- Loops are fine for small data and truly sequential logic.
