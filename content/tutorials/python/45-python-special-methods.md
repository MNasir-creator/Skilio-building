---
title: Python special methods
summary: Make your classes work with Python's built-in syntax - comparison, arithmetic, len(), in, indexing, iteration and more with dunder methods.
chapter: Classes
minutes: 11
quiz:
  - q: "Which special method does `a == b` call?"
    kind: single
    options: ["__equal__", "__eq__", "__cmp__", "__same__"]
    correct: [1]
    explain: "== calls __eq__."
  - q: "Which method makes `len(obj)` work?"
    kind: single
    options: ["__size__", "__len__", "__count__"]
    correct: [1]
    explain: "len() calls __len__, which must return a whole number."
  - q: "What does `a + b` call when a is your object?"
    kind: single
    options: ["a.__add__(b)", "b.__add__(a)", "add(a, b)"]
    correct: [0]
    explain: "The + operator calls the left operand's __add__ method."
  - q: "Which method makes `obj[i]` work?"
    kind: single
    options: ["__index__", "__getitem__", "__item__"]
    correct: [1]
    explain: "Square-bracket access calls __getitem__."
  - q: "Why are these called 'dunder' methods?"
    kind: single
    options: ["They are dangerous", "Their names have double underscores on each side", "They are deprecated"]
    correct: [1]
    explain: "Dunder is short for 'double underscore', as in __init__."
---
Why does `len()` work on lists, strings and dictionaries? Why can you add two numbers or two strings with `+`, compare dates with `<` and loop over a file? Behind each of these is a **special method**: a method with double underscores on both sides, such as `__len__` or `__add__`. Python calls them automatically when you use built-in syntax. These are often called **dunder methods** ("double underscore"). By writing them in your own classes, you can make your objects feel as natural to use as Python's built-in types. You have already met three: `__init__`, `__str__` and `__repr__`.

## Equality: __eq__

By default, `==` on two objects checks whether they are the **same object**, which is rarely what you want for data:

```python
class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y

print(Point(1, 2) == Point(1, 2))
```

```text
False
```

Define `__eq__` to compare by value:

```python
class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __eq__(self, other):
        if not isinstance(other, Point):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

print(Point(1, 2) == Point(1, 2))
print(Point(1, 2) == Point(2, 1))
print(Point(1, 2) == "a point")
```

```text
True
False
False
```

Returning `NotImplemented` (a special value, not an error) tells Python "I do not know how to compare with that type", and Python falls back to its default, which answers `False`.

## Ordering: __lt__ and friends

`<` calls `__lt__` ("less than"). Once you define it, `sorted()`, `min()` and `max()` work on your objects. The `functools.total_ordering` decorator fills in `<=`, `>` and `>=` from `__eq__` and `__lt__`:

```python
from functools import total_ordering

@total_ordering
class Version:
    def __init__(self, text):
        self.parts = tuple(int(p) for p in text.split("."))

    def __eq__(self, other):
        return self.parts == other.parts

    def __lt__(self, other):
        return self.parts < other.parts

    def __repr__(self):
        return "v" + ".".join(map(str, self.parts))

versions = [Version("1.10.0"), Version("1.2.5"), Version("1.9.9")]
print(sorted(versions))
print(max(versions))
print(Version("2.0.0") >= Version("1.99.0"))
```

```text
[v1.2.5, v1.9.9, v1.10.0]
v1.10.0
True
```

Comparing the parts as tuples of numbers gets `1.10.0 > 1.9.9` right, which a simple text comparison would get wrong.

## Arithmetic: __add__, __sub__, __mul__

Operators map to methods: `+` to `__add__`, `-` to `__sub__`, `*` to `__mul__`, and so on. A small money class shows the idea:

```python
class Money:
    def __init__(self, amount, currency="PKR"):
        self.amount = amount
        self.currency = currency

    def __add__(self, other):
        if self.currency != other.currency:
            raise ValueError("Cannot add different currencies")
        return Money(self.amount + other.amount, self.currency)

    def __mul__(self, factor):
        return Money(self.amount * factor, self.currency)

    def __repr__(self):
        return f"{self.amount:,.2f} {self.currency}"

price = Money(1500)
total = price * 3 + Money(250)
print(total)
```

```text
4,750.00 PKR
```

Each method returns a **new** object rather than changing `self`, just as `3 + 4` creates a new number.

## Length, membership and truth

```python
class Playlist:
    def __init__(self, name, songs=None):
        self.name = name
        self.songs = list(songs or [])

    def __len__(self):
        return len(self.songs)

    def __contains__(self, song):
        return song in self.songs

    def __bool__(self):
        return len(self.songs) > 0

p = Playlist("Focus", ["Rain", "Lo-fi", "Piano"])
print(len(p))
print("Piano" in p)
print(bool(Playlist("Empty")))
```

```text
3
True
False
```

- `len(p)` calls `__len__`.
- `x in p` calls `__contains__`.
- `if p:` and `bool(p)` call `__bool__` (or `__len__` if there is no `__bool__`).

## Indexing and iteration

`__getitem__` makes square brackets work. Defining `__iter__` makes the object usable in `for` loops, comprehensions and functions such as `sum()` and `list()`:

```python
class Week:
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

    def __init__(self, minutes):
        self.minutes = minutes          # study minutes per day

    def __getitem__(self, day):
        return self.minutes[self.days.index(day)]

    def __iter__(self):
        return iter(zip(self.days, self.minutes))

w = Week([30, 0, 45, 20, 0, 60, 15])
print(w["Wed"])
for day, mins in w:
    if mins == 0:
        print("Rest day:", day)
print(sum(mins for _, mins in w))
```

```text
45
Rest day: Tue
Rest day: Fri
170
```

## Calling objects: __call__

`__call__` lets you call an object like a function. It is useful for objects that hold settings and then do one job:

```python
class Discount:
    def __init__(self, percent):
        self.percent = percent

    def __call__(self, price):
        return round(price * (1 - self.percent / 100), 2)

student = Discount(20)
print(student(150))
print(list(map(student, [100, 50])))
```

```text
120.0
[80.0, 40.0]
```

## Context managers: __enter__ and __exit__

The `with` statement you used for files works with any object that defines `__enter__` and `__exit__`. That makes "set up, then always clean up" easy to reuse:

```python
import time

class Timer:
    def __enter__(self):
        self.start = time.perf_counter()
        return self

    def __exit__(self, exc_type, exc, tb):
        self.seconds = time.perf_counter() - self.start
        return False          # do not hide exceptions

with Timer() as t:
    total = sum(range(1_000_000))
print(total, t.seconds < 5)
```

```text
499999500000 True
```

(The exact time varies from computer to computer, so the example only checks that it was measured.)

## A reference table

| Syntax | Method |
|---|---|
| `str(x)`, `print(x)` | `__str__` |
| `repr(x)` | `__repr__` |
| `x == y`, `x < y` | `__eq__`, `__lt__` (and `__le__`, `__gt__`, `__ge__`) |
| `x + y`, `x - y`, `x * y` | `__add__`, `__sub__`, `__mul__` |
| `len(x)` | `__len__` |
| `item in x` | `__contains__` |
| `x[key]` | `__getitem__` (and `__setitem__` for assignment) |
| `for item in x` | `__iter__` |
| `x(...)` | `__call__` |
| `with x:` | `__enter__`, `__exit__` |
| `hash(x)`, dict keys, sets | `__hash__` |

## Common mistakes

- **Raising an error instead of returning `NotImplemented`** in comparison and arithmetic methods for unknown types.
- **Changing `self` in `__add__`.** Operators should return a new object.
- **Defining `__eq__` but expecting objects to work in sets.** Defining `__eq__` removes the default `__hash__`; define `__hash__` as well (dataclasses, next page, can do this for you).
- **Calling dunder methods directly** (`obj.__len__()`). Use the built-in syntax (`len(obj)`).

## Summary

- Special (dunder) methods connect your classes to Python's built-in syntax.
- `__eq__` and `__lt__` (with `total_ordering`) enable comparison and sorting.
- `__add__`, `__mul__` and friends define operators; return new objects.
- `__len__`, `__contains__`, `__bool__`, `__getitem__` and `__iter__` make objects behave like collections.
- `__call__` makes objects callable; `__enter__` and `__exit__` make them work with `with`.
