---
title: Python range, enumerate and zip
summary: Three built-in helpers that make loops cleaner - counting with range, numbering items with enumerate and pairing lists with zip.
chapter: Control flow
minutes: 10
quiz:
  - q: "What is `list(range(2, 10, 3))`?"
    kind: single
    options: ["[2, 5, 8]", "[2, 5, 8, 11]", "[3, 6, 9]", "[2, 3, 4]"]
    correct: [0]
    explain: "Start at 2, step by 3, stop before 10: 2, 5, 8."
  - q: "What does `enumerate([\"a\", \"b\"], start=1)` produce?"
    kind: single
    options: ["(0, \"a\"), (1, \"b\")", "(1, \"a\"), (2, \"b\")", "[\"a\", \"b\", 1]"]
    correct: [1]
    explain: "enumerate pairs a counter with each item; start sets the first number."
  - q: "What is `list(zip([1, 2, 3], [\"a\", \"b\"]))`?"
    kind: single
    options: ["[(1, \"a\"), (2, \"b\"), (3, None)]", "[(1, \"a\"), (2, \"b\")]", "An error"]
    correct: [1]
    explain: "zip stops at the shortest input, so the 3 is dropped."
  - q: "Which is the most Pythonic way to loop with both index and item?"
    kind: single
    options: ["for i in range(len(items)): item = items[i]", "for i, item in enumerate(items):", "while i < len(items):"]
    correct: [1]
    explain: "enumerate gives the index and the item together, without manual indexing."
  - q: "Why does `range(1_000_000)` use almost no memory?"
    kind: single
    options: ["It is compressed", "It produces numbers one at a time instead of storing them all", "Python limits it to 1000 numbers"]
    correct: [1]
    explain: "A range is lazy: it calculates each number when asked."
---
Three small built-in functions make `for` loops shorter, clearer and less error-prone. `range()` produces sequences of numbers, `enumerate()` numbers the items of a collection, and `zip()` walks through several collections side by side. Experienced Python programmers use them all the time; once you know them, you will rarely need to manage index variables by hand.

## range(): sequences of numbers

`range` takes up to three arguments: `range(stop)`, `range(start, stop)` or `range(start, stop, step)`. It always stops **before** `stop`:

```python
print(list(range(5)))
print(list(range(3, 8)))
print(list(range(0, 50, 10)))
print(list(range(5, 0, -1)))
print(list(range(3, 3)))
```

```text
[0, 1, 2, 3, 4]
[3, 4, 5, 6, 7]
[0, 10, 20, 30, 40]
[5, 4, 3, 2, 1]
[]
```

A negative step counts down. If the start is already past the stop, the range is empty.

A range is **lazy**: it does not store all its numbers, it calculates each one when the loop asks for it. That is why `range(1_000_000_000)` costs almost no memory. We wrap ranges in `list()` above only to show their contents.

```python
r = range(0, 100, 7)
print(len(r))
print(r[3])
print(49 in r)
```

```text
15
21
True
```

### Repeating something n times

When you do not need the number itself, use `_` as the loop variable to show that it is unused:

```python
for _ in range(3):
    print("Practice makes progress")
```

```text
Practice makes progress
Practice makes progress
Practice makes progress
```

### Building tables

`range` is ideal for generating rows of data:

```python
print("Week  Lessons")
for week in range(1, 5):
    print(f"{week:>4}  {week * 5:>7}")
```

```text
Week  Lessons
   1        5
   2       10
   3       15
   4       20
```

## enumerate(): numbering items

Often you need each item **and** its position. Beginners write this:

```python
fruits = ["apple", "banana", "cherry"]
for i in range(len(fruits)):
    print(i, fruits[i])
```

```text
0 apple
1 banana
2 cherry
```

It works, but `enumerate` says the same thing more clearly and without indexing:

```python
fruits = ["apple", "banana", "cherry"]
for i, fruit in enumerate(fruits):
    print(i, fruit)
```

```text
0 apple
1 banana
2 cherry
```

`enumerate` produces pairs `(index, item)`, which the loop unpacks. Use `start=1` for human-friendly numbering:

```python
steps = ["Read the lesson", "Try the examples", "Take the quiz"]
for number, step in enumerate(steps, start=1):
    print(f"{number}. {step}")
```

```text
1. Read the lesson
2. Try the examples
3. Take the quiz
```

### Finding positions

`enumerate` is handy when you need to remember **where** something happened:

```python
readings = [21.5, 22.0, 35.8, 22.4, 36.1]
for minute, temp in enumerate(readings):
    if temp > 30:
        print(f"Spike at minute {minute}: {temp}")
```

```text
Spike at minute 2: 35.8
Spike at minute 4: 36.1
```

## zip(): walking through lists together

`zip` combines several collections item by item, like the teeth of a zip:

```python
names = ["Amina", "Bilal", "Chen"]
scores = [88, 72, 95]
for name, score in zip(names, scores):
    print(f"{name}: {score}")
```

```text
Amina: 88
Bilal: 72
Chen: 95
```

It works with any number of collections:

```python
products = ["pen", "book", "bag"]
prices = [1.5, 12.0, 25.0]
quantities = [10, 2, 1]
total = 0
for product, price, qty in zip(products, prices, quantities):
    line = price * qty
    total += line
    print(f"{product:<5} {qty:>2} x {price:>5.2f} = {line:>6.2f}")
print(f"Total: {total:.2f}")
```

```text
pen   10 x  1.50 =  15.00
book   2 x 12.00 =  24.00
bag    1 x 25.00 =  25.00
Total: 64.00
```

### Uneven lengths

`zip` stops at the **shortest** collection, silently dropping extra items:

```python
print(list(zip([1, 2, 3], ["a", "b"])))
```

```text
[(1, 'a'), (2, 'b')]
```

If lengths must match, pass `strict=True` (Python 3.10+), and `zip` will raise an error instead of hiding the problem:

```python-error
list(zip([1, 2, 3], ["a", "b"], strict=True))
# ValueError: zip() argument 2 is shorter than argument 1
```

### Useful zip tricks

Build a dictionary from two lists:

```python
keys = ["name", "city", "level"]
values = ["Hina", "Quetta", 4]
print(dict(zip(keys, values)))
```

```text
{'name': 'Hina', 'city': 'Quetta', 'level': 4}
```

Compare each item with the next one by zipping a list with itself shifted by one:

```python
prices = [100, 104, 101, 110]
for today, tomorrow in zip(prices, prices[1:]):
    change = tomorrow - today
    print(f"{today} -> {tomorrow}: {change:+}")
```

```text
100 -> 104: +4
104 -> 101: -3
101 -> 110: +9
```

"Unzip" a list of pairs back into separate tuples with `zip(*pairs)`:

```python
pairs = [("a", 1), ("b", 2), ("c", 3)]
letters, numbers = zip(*pairs)
print(letters)
print(numbers)
```

```text
('a', 'b', 'c')
(1, 2, 3)
```

## Combining them

`enumerate` and `zip` work together. Here we number rows that come from two lists:

```python
names = ["Amina", "Bilal", "Chen"]
scores = [88, 72, 95]
for rank, (name, score) in enumerate(zip(names, scores), start=1):
    print(rank, name, score)
```

```text
1 Amina 88
2 Bilal 72
3 Chen 95
```

Note the brackets around `(name, score)`: each item from `enumerate` is `(index, (name, score))`.

## Common mistakes

- **Expecting `range(1, 10)` to include 10.** Use `range(1, 11)`.
- **Writing `for i in range(len(items))`** just to get items. Use `for item in items`, or `enumerate` if you also need the index.
- **Forgetting that `zip` drops extra items.** Use `strict=True` when lengths must match.
- **Printing a range or zip directly.** `print(zip(a, b))` shows an object, not the pairs; wrap it in `list()` to see them.

## Summary

- `range(start, stop, step)` produces numbers lazily; `stop` is excluded; negative steps count down.
- `enumerate(items, start=1)` gives `(position, item)` pairs.
- `zip(a, b, ...)` pairs up items from several collections and stops at the shortest; `strict=True` checks lengths.
- `dict(zip(keys, values))` builds a dictionary; `zip(*pairs)` unzips.
- These helpers replace manual index counting and make loops easier to read.
