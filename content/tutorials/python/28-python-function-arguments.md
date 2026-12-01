---
title: Python function arguments in depth
summary: Positional and keyword arguments, *args and **kwargs, keyword-only parameters, unpacking calls and the mutable default trap.
chapter: Functions
minutes: 12
quiz:
  - q: "In `def total(*prices):`, what is `prices` inside the function?"
    kind: single
    options: ["A list", "A tuple of all positional arguments", "A dictionary"]
    correct: [1]
    explain: "*args collects extra positional arguments into a tuple."
  - q: "In `def info(**details):`, what is `details`?"
    kind: single
    options: ["A tuple", "A dictionary of the keyword arguments", "A string"]
    correct: [1]
    explain: "**kwargs collects keyword arguments into a dictionary."
  - q: "With `def f(a, *, b):`, which call is valid?"
    kind: single
    options: ["f(1, 2)", "f(1, b=2)", "f(a=1, 2)"]
    correct: [1]
    explain: "Parameters after * are keyword-only, so b must be named."
  - q: "What does `print(*[1, 2, 3])` print?"
    kind: single
    options: ["[1, 2, 3]", "1 2 3", "*[1, 2, 3]"]
    correct: [1]
    explain: "* in a call unpacks the list into separate arguments."
  - q: "Why is `def add(item, items=[])` a problem?"
    kind: single
    options: ["Lists cannot be defaults", "The same list is reused on every call, so items pile up", "It is a syntax error"]
    correct: [1]
    explain: "Default values are created once. Use items=None and create a new list inside."
---
The previous page showed simple parameters, defaults and keyword arguments. Python's argument system goes further. A function can accept **any number** of values, insist that some arguments are **named**, and you can **unpack** a list or dictionary straight into a call. These features power many libraries you will use, from `print()` itself to Pandas, so understanding them helps you read documentation as well as write flexible functions of your own.

## Positional and keyword arguments: a recap

Arguments can be passed by **position** or by **name** (keyword). Positional ones must come first:

```python
def book_lesson(student, day, time="10:00"):
    return f"{student} on {day} at {time}"

print(book_lesson("Hina", "Monday"))
print(book_lesson("Hina", "Monday", "14:30"))
print(book_lesson("Hina", time="09:00", day="Friday"))
```

```text
Hina on Monday at 10:00
Hina on Monday at 14:30
Hina on Friday at 09:00
```

A positional argument after a keyword argument is a syntax error: `book_lesson(student="Hina", "Monday")`.

## *args: any number of positional arguments

Put `*` before a parameter name to collect **all remaining positional arguments** into a tuple. By convention it is called `args`, but any name works:

```python
def total(*prices):
    print("Received:", prices)
    return sum(prices)

print(total(5, 10))
print(total(1, 2, 3, 4))
print(total())
```

```text
Received: (5, 10)
15
Received: (1, 2, 3, 4)
10
Received: ()
0
```

You can combine normal parameters with `*args`; the normal ones are filled first:

```python
def announce(title, *names):
    print(title + ":", ", ".join(names))

announce("Winners", "Amina", "Chen")
announce("Late", "Omar")
```

```text
Winners: Amina, Chen
Late: Omar
```

This is how `print()` accepts any number of values.

## **kwargs: any number of keyword arguments

`**` collects **extra keyword arguments** into a dictionary:

```python
def create_profile(username, **details):
    profile = {"username": username}
    profile.update(details)
    return profile

print(create_profile("hina", city="Quetta", level=4))
print(create_profile("omar"))
```

```text
{'username': 'hina', 'city': 'Quetta', 'level': 4}
{'username': 'omar'}
```

`**kwargs` is common in functions that pass options through to another function, such as plotting libraries that accept dozens of optional style settings.

## The full order of parameters

When you combine everything, parameters must appear in this order:

1. normal parameters,
2. `*args`,
3. keyword-only parameters (with or without defaults),
4. `**kwargs`.

```python
def report(title, *values, sep=", ", **options):
    line = title + ": " + sep.join(str(v) for v in values)
    if options.get("upper"):
        line = line.upper()
    return line

print(report("Scores", 81, 92, 77))
print(report("Scores", 81, 92, sep=" | ", upper=True))
```

```text
Scores: 81, 92, 77
SCORES: 81 | 92
```

## Keyword-only parameters

Any parameter after `*args`, or after a bare `*`, **must** be passed by name. This prevents mix-ups in calls with several similar values:

```python
def transfer(amount, *, from_account, to_account):
    return f"Move {amount} from {from_account} to {to_account}"

print(transfer(500, from_account="savings", to_account="current"))
```

```text
Move 500 from savings to current
```

Calling `transfer(500, "savings", "current")` is an error, which is exactly the point: nobody can swap the accounts by accident.

There is also a `/` marker for **positional-only** parameters, which you will mainly see in the documentation of built-in functions, such as `len(obj, /)`.

## Unpacking arguments in a call

The `*` and `**` symbols also work the other way round, in **calls**. `*` spreads a list or tuple into separate positional arguments; `**` spreads a dictionary into keyword arguments:

```python
def area(width, height):
    return width * height

size = (4, 5)
print(area(*size))

options = {"width": 2, "height": 9}
print(area(**options))

numbers = [3, 1, 2]
print(*numbers)
print(*numbers, sep=" < ")
```

```text
20
18
3 1 2
3 < 1 < 2
```

This is handy when your data is already in a list or dictionary, for example settings loaded from a file.

## The mutable default trap

Default values are created **once**, when the function is defined, not on each call. With an immutable default (a number, a string, `None`) that never matters. With a **mutable** default such as a list, the same list is shared by every call:

```python
def add_task(task, tasks=[]):
    tasks.append(task)
    return tasks

print(add_task("read"))
print(add_task("practise"))
```

```text
['read']
['read', 'practise']
```

The second call "remembered" the first task, which is almost never what you want. The standard fix is to use `None` as the default and create a new list inside:

```python
def add_task(task, tasks=None):
    if tasks is None:
        tasks = []
    tasks.append(task)
    return tasks

print(add_task("read"))
print(add_task("practise"))
```

```text
['read']
['practise']
```

## Arguments are passed by reference

When you pass a list or dictionary to a function, the function receives the **same object**, not a copy. Changes inside the function are visible outside:

```python
def give_bonus(scores):
    for name in scores:
        scores[name] += 5

results = {"Ali": 70, "Sara": 85}
give_bonus(results)
print(results)
```

```text
{'Ali': 75, 'Sara': 90}
```

Sometimes that is exactly what you want. If not, make a copy inside the function (`scores = dict(scores)`) or return a new object instead of changing the argument.

## Common mistakes

- **Putting positional arguments after keyword arguments** in a call.
- **Using a list or dictionary as a default value.** Use `None` and create the object inside.
- **Forgetting that `args` is a tuple and `kwargs` a dictionary**, and treating them like single values.
- **Changing an argument by accident** inside a function. Copy it first if the caller's data must stay the same.

## Summary

- Pass arguments by position or by keyword; positional ones come first.
- `*args` gathers extra positional arguments into a tuple; `**kwargs` gathers extra keyword arguments into a dictionary.
- Parameters after `*` are keyword-only, which makes calls safer.
- In a call, `*list` and `**dict` unpack values into arguments.
- Never use a mutable default; use `None` instead.
- Functions receive the same list or dictionary object, not a copy.
