---
title: Python type hints
summary: Describe what types your functions expect and return - basic hints, collections, optional values, unions and checking them with tools.
chapter: Advanced
minutes: 10
quiz:
  - q: "What does Python do at run time with the hint in `def f(x: int) -> int:`?"
    kind: single
    options: ["Converts x to int", "Raises an error if x is not an int", "Nothing: hints are for people and tools"]
    correct: [2]
    explain: "Python stores hints but does not enforce them. Tools such as mypy check them before you run the code."
  - q: "How do you write 'a list of strings' as a type hint?"
    kind: single
    options: ["list(str)", "list[str]", "[str]", "List<str>"]
    correct: [1]
    explain: "Since Python 3.9 you can write list[str]."
  - q: "What does `str | None` mean?"
    kind: single
    options: ["A string or None", "A string that is never None", "An error"]
    correct: [0]
    explain: "| combines types: the value may be a string or None (Python 3.10+)."
  - q: "Which hint describes a dictionary from names to scores?"
    kind: single
    options: ["dict[str, int]", "dict(str: int)", "{str: int}"]
    correct: [0]
    explain: "dict[KeyType, ValueType]."
  - q: "What is the main benefit of type hints?"
    kind: single
    options: ["Faster programs", "Clearer code, better editor help and errors found before running", "Smaller files"]
    correct: [1]
    explain: "Hints document intent and let tools catch mistakes early."
---
Python is **dynamically typed**: a variable can hold any type, and functions accept whatever you pass them. That makes small programs quick to write, but in larger code it becomes hard to remember what each function expects. Is `user_id` a number or a string? Can this function return `None`? **Type hints** answer such questions right in the code. Python itself ignores them when running, but your editor uses them to give better suggestions, and checking tools use them to find bugs before the program ever runs. Most modern Python libraries and team codebases use type hints throughout.

## Hinting variables and functions

Add a colon and a type after a name; add `->` and a type for a function's return value:

```python
def full_name(first: str, last: str) -> str:
    return f"{first} {last}"

def average(scores: list[float]) -> float:
    return sum(scores) / len(scores)

level: int = 3
print(full_name("Amina", "Khan"))
print(average([72.5, 88.0]))
```

```text
Amina Khan
80.25
```

Read `def average(scores: list[float]) -> float` as "average takes a list of floats and returns a float". The hints describe the **contract** of the function.

## Hints are not enforced

Python stores hints but does not check them at run time. This call breaks the hint and still runs:

```python
def double(x: int) -> int:
    return x * 2

print(double("ab"))
```

```text
abab
```

That is why separate tools exist. Running **mypy** (`pip install mypy`, then `mypy program.py`) on this file would report:

```text
error: Argument 1 to "double" has incompatible type "str"; expected "int"
```

Editors such as VS Code (with Pylance) and PyCharm show the same kind of warnings as you type, which catches mistakes in seconds.

## The basic types

The built-in types can be used directly: `int`, `float`, `str`, `bool`, `bytes`, and `None` for "returns nothing":

```python
def log(message: str) -> None:
    print("LOG:", message)

log("started")
```

```text
LOG: started
```

## Collections

Put the type of the items in square brackets:

```python
def count_words(text: str) -> dict[str, int]:
    counts: dict[str, int] = {}
    for word in text.lower().split():
        counts[word] = counts.get(word, 0) + 1
    return counts

def first_and_last(items: list[str]) -> tuple[str, str]:
    return items[0], items[-1]

tags: set[str] = {"python", "data"}
print(count_words("Data beats opinions data wins"))
print(first_and_last(["a", "b", "c"]))
```

```text
{'data': 2, 'beats': 1, 'opinions': 1, 'wins': 1}
('a', 'c')
```

- `list[int]`: a list of ints.
- `dict[str, float]`: keys are strings, values are floats.
- `tuple[str, int]`: exactly two items, a string then an int; `tuple[int, ...]` means any number of ints.
- `set[str]`: a set of strings.

## Optional values and unions

When a value may be missing, say so. `X | None` means "an X or None" (Python 3.10+; older code writes `Optional[X]` from the `typing` module):

```python
def find_user(users: dict[int, str], user_id: int) -> str | None:
    return users.get(user_id)

users = {1: "amina", 2: "bilal"}
name = find_user(users, 3)
if name is None:
    print("No such user")
else:
    print(name.upper())
```

```text
No such user
```

The hint warns every caller that the result might be `None`, and checkers complain if you call `.upper()` without handling that case first. This alone prevents a whole category of crashes.

`|` also combines other types:

```python
def to_float(value: int | float | str) -> float:
    return float(value)

print(to_float(3), to_float(2.5), to_float("1.25"))
```

```text
3.0 2.5 1.25
```

## Hinting classes and dataclasses

Your own classes are types too. Dataclasses (from the earlier page) are built on hints:

```python
from dataclasses import dataclass

@dataclass
class Course:
    title: str
    pages: int
    tags: list[str]

def longest(courses: list[Course]) -> Course:
    return max(courses, key=lambda c: c.pages)

catalog = [Course("Python", 50, ["basics"]), Course("Pandas", 30, ["data"])]
print(longest(catalog).title)
```

```text
Python
```

## Functions as values

`Callable` from `collections.abc` describes functions: `Callable[[ArgTypes], ReturnType]`:

```python
from collections.abc import Callable

def apply_to_all(values: list[float], func: Callable[[float], float]) -> list[float]:
    return [func(v) for v in values]

print(apply_to_all([1.0, 2.0], lambda x: x * 10))
```

```text
[10.0, 20.0]
```

## Type aliases

Long types can be given a name, which makes signatures easier to read:

```python
Scores = dict[str, list[int]]

def best_student(scores: Scores) -> str:
    return max(scores, key=lambda name: sum(scores[name]) / len(scores[name]))

print(best_student({"amina": [80, 90], "bilal": [95, 70], "chen": [88, 91]}))
```

```text
chen
```

## Any: the escape hatch

`Any` (from `typing`) means "any type, do not check". Use it sparingly, for values that are genuinely unpredictable, such as parsed JSON:

```python
import json
from typing import Any

def load(text: str) -> dict[str, Any]:
    return json.loads(text)

print(load('{"name": "Hina", "level": 4}')["level"])
```

```text
4
```

## How much to annotate

- Annotate function **parameters and return values**: this is where hints help most.
- Local variables rarely need hints; tools work out their types from the values.
- Start with the most important functions; you can add hints to an existing codebase gradually.

## Common mistakes

- **Expecting hints to convert or validate values.** They do neither at run time.
- **Forgetting `| None`** on functions that can return `None`.
- **Writing `list(str)` or `[str]`** instead of `list[str]`.
- **Using `Any` everywhere**, which switches the checking off.

## Summary

- Hints describe types: `name: type` for parameters and variables, `-> type` for return values.
- Python ignores hints at run time; mypy and editors check them before you run.
- Collections: `list[int]`, `dict[str, float]`, `tuple[str, int]`, `set[str]`.
- `X | None` marks optional values; `A | B` allows several types.
- Your own classes and dataclasses are types; `Callable` and type aliases describe more complex things.
