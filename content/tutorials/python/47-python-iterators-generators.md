---
title: Python iterators and generators
summary: How for loops really work, and how generators with yield produce values one at a time to save memory and build data pipelines.
chapter: Advanced
minutes: 12
quiz:
  - q: "What does `next(iterator)` do?"
    kind: single
    options: ["Restarts the iterator", "Returns the next value, or raises StopIteration when there are none left", "Returns all remaining values"]
    correct: [1]
    explain: "next() asks for one value at a time; StopIteration signals the end."
  - q: "What makes a function a generator?"
    kind: single
    options: ["The word generator in its name", "Using yield in its body", "Returning a list"]
    correct: [1]
    explain: "Any function containing yield returns a generator when called."
  - q: "What happens to a generator's local variables between values?"
    kind: single
    options: ["They are reset", "They are kept, and the function resumes after the yield", "They become global"]
    correct: [1]
    explain: "A generator pauses at yield and continues from there on the next request."
  - q: "Why is `sum(x * x for x in range(10_000_000))` memory-friendly?"
    kind: single
    options: ["sum is special", "The generator expression produces one value at a time instead of building a list", "Python compresses the numbers"]
    correct: [1]
    explain: "Round brackets create a lazy generator; square brackets would build a huge list first."
  - q: "What happens if you loop over the same generator twice?"
    kind: single
    options: ["The values repeat", "The second loop gets nothing, because a generator is used up after one pass", "An error"]
    correct: [1]
    explain: "Generators are single-use. Create a new one to loop again."
---
You have looped over lists, strings, dictionaries, files and ranges with `for`. They all work because they follow the same small protocol called **iteration**. Understanding it unlocks one of Python's most useful features: **generators**, functions that produce a series of values **one at a time**, only when asked. Generators let you process files with millions of lines, endless streams of data or expensive calculations without loading everything into memory at once.

## Iterables and iterators

- An **iterable** is anything you can loop over: a list, a string, a dictionary, a file, a range.
- An **iterator** is the object that actually hands out the values, one at a time.

`iter()` gets an iterator from an iterable, and `next()` asks it for the next value:

```python
colors = ["red", "green", "blue"]
it = iter(colors)
print(next(it))
print(next(it))
print(next(it))
```

```text
red
green
blue
```

When there are no values left, `next()` raises `StopIteration`:

```python-error
it = iter(["only one"])
next(it)
next(it)
# StopIteration
```

A `for` loop does exactly this behind the scenes: it calls `iter()` once, then `next()` repeatedly, and stops quietly when `StopIteration` appears.

## Generators: functions that yield

A **generator function** looks like a normal function but uses `yield` instead of (or as well as) `return`. Calling it does not run the body; it returns a **generator** object. Each time a value is requested, the function runs until the next `yield`, hands out that value and **pauses**, keeping all its local variables:

```python
def countdown(n):
    print("starting")
    while n > 0:
        yield n
        n -= 1
    print("finished")

gen = countdown(3)
print(type(gen).__name__)
for value in gen:
    print(value)
```

```text
generator
starting
3
2
1
finished
```

Notice that "starting" was printed only when the loop asked for the first value, not when `countdown(3)` was called. Generators are **lazy**: they do no work until a value is needed.

## Why lazy matters: memory

A list holds all its values in memory at once. A generator holds only its current state. Compare:

```python
import sys

squares_list = [n * n for n in range(1_000_000)]
squares_gen = (n * n for n in range(1_000_000))
print(sys.getsizeof(squares_list) > 1_000_000)
print(sys.getsizeof(squares_gen) < 1_000)
print(sum(squares_gen) == sum(squares_list))
```

```text
True
True
True
```

The list takes megabytes; the generator takes a few hundred bytes, yet both give the same total. The round-bracket form `(expression for item in items)` is a **generator expression**, the lazy cousin of a list comprehension. When you only need to loop over results once, or pass them to `sum`, `max`, `any` or `all`, a generator expression is the efficient choice:

```python
words = ["data", "python", "ai", "numpy"]
print(any(len(w) > 5 for w in words))
print(all(w.islower() for w in words))
print(max(len(w) for w in words))
```

```text
True
True
6
```

## Infinite generators

Because values are produced only on request, a generator can even be **endless**. The consumer decides when to stop:

```python
def ids(prefix):
    n = 1
    while True:
        yield f"{prefix}-{n:04d}"
        n += 1

gen = ids("ORD")
print(next(gen))
print(next(gen))
print([next(gen) for _ in range(3)])
```

```text
ORD-0001
ORD-0002
['ORD-0003', 'ORD-0004', 'ORD-0005']
```

`itertools.islice` takes the first few values of any iterator neatly:

```python
from itertools import islice

def fibonacci():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

print(list(islice(fibonacci(), 10)))
```

```text
[0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
```

## Data pipelines

Generators chain together beautifully. Each step takes an iterable and yields processed values, so data flows through the whole pipeline one item at a time. This is how you would process a huge log file without reading it all into memory:

```python
log_lines = [
    "INFO user=amina action=login",
    "ERROR user=bilal action=pay code=402",
    "INFO user=chen action=logout",
    "ERROR user=amina action=upload code=413",
]

def errors(lines):
    for line in lines:
        if line.startswith("ERROR"):
            yield line

def parse(lines):
    for line in lines:
        fields = dict(part.split("=") for part in line.split()[1:])
        yield fields

for event in parse(errors(log_lines)):
    print(event["user"], event["action"], event["code"])
```

```text
bilal pay 402
amina upload 413
```

With a real file, you would pass the open file object instead of the list; nothing else changes.

## yield from

`yield from` hands out every value from another iterable, which is handy when a generator delegates to another one, for example when walking nested data:

```python
def flatten(items):
    for item in items:
        if isinstance(item, list):
            yield from flatten(item)
        else:
            yield item

print(list(flatten([1, [2, [3, 4]], 5])))
```

```text
[1, 2, 3, 4, 5]
```

## Generators are single-use

Once a generator has produced all its values, it is exhausted. Looping over it again gives nothing:

```python
gen = (n * 2 for n in range(3))
print(list(gen))
print(list(gen))
```

```text
[0, 2, 4]
[]
```

If you need the values twice, either create a new generator or store them in a list.

## Useful tools in itertools

The `itertools` module is full of building blocks that work lazily:

```python
from itertools import count, chain, groupby, accumulate

print(list(zip(count(1), ["a", "b", "c"])))
print(list(chain([1, 2], (3, 4), range(5, 7))))
print(list(accumulate([5, 10, 3])))
sales = [("north", 5), ("north", 3), ("south", 7)]
for region, rows in groupby(sales, key=lambda r: r[0]):
    print(region, sum(qty for _, qty in rows))
```

```text
[(1, 'a'), (2, 'b'), (3, 'c')]
[1, 2, 3, 4, 5, 6]
[5, 15, 18]
north 8
south 7
```

Note that `groupby` only groups **neighbouring** items with the same key, so sort the data by that key first.

## Common mistakes

- **Expecting a generator function to run when called.** It only runs when values are requested.
- **Looping over an exhausted generator** and wondering why it is empty.
- **Using `len()` or indexing on a generator.** Generators have neither; convert to a list if you need them.
- **Building a big list just to loop over it once.** Use a generator expression instead.

## Summary

- `for` loops use iterators: `iter()` gets one, `next()` asks for values, `StopIteration` ends.
- A function with `yield` is a generator: it pauses at each `yield` and resumes on the next request.
- Generators are lazy and memory-efficient; generator expressions use round brackets.
- They can be infinite, and chain into pipelines that process data one item at a time.
- `yield from` delegates to another iterable; `itertools` offers lazy building blocks.
- Generators are single-use.
