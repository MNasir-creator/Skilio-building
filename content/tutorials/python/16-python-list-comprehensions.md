---
title: Python list comprehensions
summary: Build new lists in one readable line - transform items, filter them, and know when a normal loop is clearer.
chapter: Collections
minutes: 11
quiz:
  - q: "What is `[x * 2 for x in [1, 2, 3]]`?"
    kind: single
    options: ["[1, 2, 3, 1, 2, 3]", "[2, 4, 6]", "[1, 4, 9]", "6"]
    correct: [1]
    explain: "The expression x * 2 is applied to each item."
  - q: "What is `[x for x in range(10) if x % 3 == 0]`?"
    kind: single
    options: ["[0, 3, 6, 9]", "[3, 6, 9]", "[1, 4, 7]", "[0, 1, 2]"]
    correct: [0]
    explain: "Only the numbers whose remainder by 3 is 0 are kept, including 0."
  - q: "Where does the `if` go when you want to filter items?"
    kind: single
    options: ["Before the for", "After the for", "Either place, it means the same"]
    correct: [1]
    explain: "A filter goes at the end: [x for x in items if condition]."
  - q: "What does `[\"pass\" if m >= 50 else \"fail\" for m in [40, 70]]` give?"
    kind: single
    options: ["[\"fail\", \"pass\"]", "[\"pass\"]", "[70]", "An error"]
    correct: [0]
    explain: "An if/else before the for chooses a value for every item; it does not filter."
  - q: "What does `{n: n * n for n in range(3)}` create?"
    kind: single
    options: ["A list", "A set", "A dictionary {0: 0, 1: 1, 2: 4}", "A tuple"]
    correct: [2]
    explain: "Curly braces with key: value make a dictionary comprehension."
---
Many loops follow the same shape: start with an empty list, loop over some items, maybe skip a few, and append a transformed value. Python has a compact way to write that whole pattern in one line: the **list comprehension**. Comprehensions are everywhere in professional Python code, especially in data work, so learning to read and write them is a real step up. This page builds them up slowly from loops you already know.

## From loop to comprehension

Here is a loop that squares every number in a list:

```python
numbers = [1, 2, 3, 4, 5]
squares = []
for n in numbers:
    squares.append(n * n)
print(squares)
```

```text
[1, 4, 9, 16, 25]
```

The same thing as a comprehension:

```python
numbers = [1, 2, 3, 4, 5]
squares = [n * n for n in numbers]
print(squares)
```

```text
[1, 4, 9, 16, 25]
```

Read it from the inside out: "**n times n**, **for each n** in numbers". The general shape is:

```text
[expression for item in collection]
```

The expression is what goes into the new list; the `for` part says where the items come from.

## Transforming items

The expression can be any calculation or method call:

```python
names = ["amina", "bilal", "chen"]
print([name.title() for name in names])
print([len(name) for name in names])

prices = [100, 250, 80]
print([round(p * 1.17, 2) for p in prices])
```

```text
['Amina', 'Bilal', 'Chen']
[5, 5, 4]
[117.0, 292.5, 93.6]
```

Converting text to numbers is a very common use:

```python
raw = ["12", "7", "30"]
values = [int(x) for x in raw]
print(values, sum(values))
```

```text
[12, 7, 30] 49
```

## Filtering with if

Add an `if` at the **end** to keep only some items:

```python
marks = [45, 82, 67, 39, 90, 51]
passed = [m for m in marks if m >= 50]
print(passed)
```

```text
[82, 67, 90, 51]
```

You can transform and filter in the same comprehension:

```python
words = ["data", "AI", "python", "ML", "numpy"]
long_upper = [w.upper() for w in words if len(w) > 2]
print(long_upper)
```

```text
['DATA', 'PYTHON', 'NUMPY']
```

Compare it with the loop it replaces:

```python
words = ["data", "AI", "python", "ML", "numpy"]
long_upper = []
for w in words:
    if len(w) > 2:
        long_upper.append(w.upper())
print(long_upper)
```

```text
['DATA', 'PYTHON', 'NUMPY']
```

Four lines became one, and the comprehension reads almost like a sentence.

## Choosing a value with if/else

An `if` at the end **filters** (some items are dropped). To **choose between two values** for every item, put a conditional expression **before** the `for`:

```python
marks = [45, 82, 67, 39]
results = ["pass" if m >= 50 else "fail" for m in marks]
print(results)
```

```text
['fail', 'pass', 'pass', 'fail']
```

The difference in position matters:

- `[x for x in items if test]` keeps only some items.
- `[a if test else b for x in items]` keeps every item and picks a value.

## Using range()

`range()` produces a sequence of numbers, which makes comprehensions great for generating data:

```python
print([n for n in range(5)])
print([n * 10 for n in range(1, 6)])
print([n for n in range(20) if n % 4 == 0])
```

```text
[0, 1, 2, 3, 4]
[10, 20, 30, 40, 50]
[0, 4, 8, 12, 16]
```

## Working with pairs and records

Comprehensions work well with lists of tuples. You can unpack each tuple in the `for` part:

```python
orders = [("pen", 3, 1.5), ("book", 1, 12.0), ("bag", 2, 25.0)]
totals = [qty * price for name, qty, price in orders]
print(totals)
print(sum(totals))
expensive = [name for name, qty, price in orders if price > 10]
print(expensive)
```

```text
[4.5, 12.0, 50.0]
66.5
['book', 'bag']
```

## Nested loops

A comprehension can have more than one `for`. They run in the same order as nested loops would, left to right:

```python
sizes = ["S", "M"]
colors = ["red", "blue"]
variants = [f"{c}-{s}" for c in colors for s in sizes]
print(variants)
```

```text
['red-S', 'red-M', 'blue-S', 'blue-M']
```

A common use is **flattening** a list of lists into one list:

```python
rows = [[1, 2, 3], [4, 5], [6]]
flat = [value for row in rows for value in row]
print(flat)
```

```text
[1, 2, 3, 4, 5, 6]
```

## Other comprehensions

The same idea works for dictionaries and sets, using curly braces.

```python
names = ["Sara", "Omar", "Lina"]
lengths = {name: len(name) for name in names}
print(lengths)

emails = ["a@x.com", "b@y.com", "c@x.com"]
domains = {e.split("@")[1] for e in emails}
print(sorted(domains))
```

```text
{'Sara': 4, 'Omar': 4, 'Lina': 4}
['x.com', 'y.com']
```

A dictionary comprehension uses `key: value`; a set comprehension has just a value and removes duplicates automatically.

If you use round brackets instead, you get a **generator expression**, which produces values one at a time instead of building a whole list. It is ideal inside functions such as `sum()`:

```python
print(sum(n * n for n in range(1, 101)))
```

```text
338350
```

Generators get their own page near the end of this course.

## When not to use a comprehension

Comprehensions are for building a collection. Use a normal `for` loop when:

- the loop body has several steps or side effects, such as printing or saving files;
- the comprehension would need more than one `if` and two `for` parts;
- a reader would need to stop and puzzle it out.

Readable code beats short code. If a comprehension does not fit comfortably on one line, a loop is probably clearer.

## Common mistakes

- **Putting a filter `if` before the `for`.** `[x if x > 0 for x in nums]` is a `SyntaxError`; a filter goes at the end, and an if before the for needs an `else`.
- **Using a comprehension just to run code**, such as `[print(x) for x in items]`. It builds a useless list of `None`s; use a loop.
- **Getting nested loop order backwards.** The first `for` is the outer loop.
- **Forgetting that the result is a new list.** The original list is not changed.

## Summary

- `[expression for item in collection]` builds a new list from each item.
- Add `if condition` at the end to filter items.
- Use `a if test else b` before the `for` to choose a value for every item.
- Several `for` parts act like nested loops, useful for combinations and flattening.
- `{k: v for ...}` builds a dictionary, `{v for ...}` a set and `(v for ...)` a generator.
- Prefer a normal loop when the logic is long or has side effects.
