---
title: Python match statements
summary: Choose between many cases by matching values, alternatives, sequences and dictionaries with match and case.
chapter: Control flow
minutes: 10
quiz:
  - q: "What does `case _:` do in a match statement?"
    kind: single
    options: ["Matches only the underscore character", "Matches anything that no earlier case matched", "Is a syntax error"]
    correct: [1]
    explain: "_ is the wildcard: it is the default case, like else."
  - q: "How do you match either \"y\" or \"yes\" in one case?"
    kind: single
    options: ["case \"y\" and \"yes\":", "case \"y\" | \"yes\":", "case [\"y\", \"yes\"]:"]
    correct: [1]
    explain: "| separates alternatives inside a single case."
  - q: "With `match (2, 5): case (x, y): print(x + y)`, what is printed?"
    kind: single
    options: ["(2, 5)", "7", "Nothing"]
    correct: [1]
    explain: "The tuple pattern captures 2 into x and 5 into y."
  - q: "What does `case n if n < 0:` add to a case?"
    kind: single
    options: ["A guard: the case only matches when the condition is true", "A loop", "An error"]
    correct: [0]
    explain: "The if after a pattern is a guard condition."
  - q: "Which Python version introduced match?"
    kind: single
    options: ["3.6", "3.8", "3.10", "3.12"]
    correct: [2]
    explain: "Structural pattern matching arrived in Python 3.10."
---
When a value can be one of many things, a long `if`/`elif` chain can get repetitive: `if command == "start" ... elif command == "stop" ... elif command == "help" ...`. Python 3.10 added the **match statement**, which compares one value against a list of **patterns** and runs the first case that fits. For simple values it reads like a neat menu; for structured data such as lists and dictionaries it can also pull out the parts you need in the same step. It is newer than most other Python features, so you will see it in modern code more than in older tutorials.

## A first match

```python
command = "stop"

match command:
    case "start":
        print("Starting the timer.")
    case "stop":
        print("Stopping the timer.")
    case "reset":
        print("Timer reset to zero.")
    case _:
        print("Unknown command.")
```

```text
Stopping the timer.
```

Python takes the value after `match` and tries each `case` from top to bottom. The first one that matches runs, and the rest are skipped. `case _:` is the **wildcard**: it matches anything, so it works like `else`. Without it, a value that matches nothing simply does nothing.

## Several values in one case

Use `|` to list alternatives:

```python
answer = "Y"

match answer.lower():
    case "y" | "yes":
        print("Confirmed.")
    case "n" | "no":
        print("Cancelled.")
    case _:
        print("Please answer yes or no.")
```

```text
Confirmed.
```

## Matching numbers

Literal numbers work the same way:

```python
status = 404

match status:
    case 200:
        message = "OK"
    case 301 | 302:
        message = "Moved"
    case 404:
        message = "Not found"
    case 500:
        message = "Server error"
    case _:
        message = "Other status"
print(status, message)
```

```text
404 Not found
```

## Guards: extra conditions

A **guard** is an `if` after a pattern. The case matches only when the pattern fits **and** the condition is true. A bare name in a pattern captures the value:

```python
def describe(n):
    match n:
        case 0:
            return "zero"
        case x if x < 0:
            return "negative"
        case x if x % 2 == 0:
            return "positive and even"
        case _:
            return "positive and odd"

for value in [0, -3, 8, 5]:
    print(value, describe(value))
```

```text
0 zero
-3 negative
8 positive and even
5 positive and odd
```

## Matching sequences

Patterns can describe the **shape** of a list or tuple and capture its parts. This is where `match` becomes more powerful than `if`:

```python
def where(point):
    match point:
        case (0, 0):
            return "at the origin"
        case (0, y):
            return f"on the y-axis at {y}"
        case (x, 0):
            return f"on the x-axis at {x}"
        case (x, y):
            return f"at ({x}, {y})"

print(where((0, 0)))
print(where((0, 5)))
print(where((3, 0)))
print(where((2, 7)))
```

```text
at the origin
on the y-axis at 5
on the x-axis at 3
at (2, 7)
```

`*` captures "the rest", just like in unpacking:

```python
def run(words):
    match words:
        case ["help"]:
            return "Commands: add, list, help"
        case ["add", item]:
            return f"Added {item}"
        case ["add", *items]:
            return f"Added {len(items)} items"
        case []:
            return "Type a command"
        case _:
            return "Unknown command"

print(run("help".split()))
print(run("add milk".split()))
print(run("add milk eggs bread".split()))
print(run([]))
```

```text
Commands: add, list, help
Added milk
Added 3 items
Type a command
```

This is a tidy way to build small command-line tools and chat bots.

## Matching dictionaries

A dictionary pattern checks that certain keys exist (and optionally have certain values), and captures the values you name. Extra keys are allowed:

```python
def handle(event):
    match event:
        case {"type": "signup", "user": name}:
            return f"Welcome, {name}!"
        case {"type": "purchase", "amount": amount} if amount > 100:
            return f"Big order: {amount}"
        case {"type": "purchase", "amount": amount}:
            return f"Order: {amount}"
        case {"type": other}:
            return f"Ignored event: {other}"

print(handle({"type": "signup", "user": "Hina"}))
print(handle({"type": "purchase", "amount": 250, "currency": "PKR"}))
print(handle({"type": "purchase", "amount": 40}))
print(handle({"type": "logout"}))
```

```text
Welcome, Hina!
Big order: 250
Order: 40
Ignored event: logout
```

Data from web services often arrives as dictionaries like these, so this pattern is genuinely useful.

## Matching types

You can match by type with `ClassName()` patterns:

```python
def kind(value):
    match value:
        case bool():
            return "a boolean"
        case int() | float():
            return "a number"
        case str():
            return "some text"
        case list():
            return "a list"
        case _:
            return "something else"

for v in [True, 3, 2.5, "hi", [1], None]:
    print(repr(v), "is", kind(v))
```

```text
True is a boolean
3 is a number
2.5 is a number
'hi' is some text
[1] is a list
None is something else
```

`bool()` comes first because `True` is also an `int` in Python; the first matching case wins.

## match or if?

- Use `if`/`elif` for ranges and general conditions (`score >= 90`).
- Use `match` when you compare **one value** against many **fixed options**, or when you want to check the **shape** of a list or dictionary and pull out its parts.

Both are correct Python; choose whichever reads more clearly.

## Common mistakes

- **Using a variable name as if it were a constant.** `case limit:` does not compare with a variable called `limit`; it captures the value into a new name and always matches. Compare with a guard instead: `case x if x == limit:`.
- **Forgetting `case _:`** when unknown values should be handled.
- **Putting the wildcard first.** `case _:` matches everything, so later cases never run.
- **Running on Python older than 3.10**, where `match` is a syntax error.

## Summary

- `match value:` compares a value with `case` patterns in order; the first match runs.
- `case _:` is the catch-all, like `else`.
- `|` lists alternatives; `case x if condition:` adds a guard.
- Sequence patterns (`[first, *rest]`, `(x, y)`) and dictionary patterns (`{"type": t}`) check the shape of data and capture parts.
- Type patterns such as `int()` and `str()` match by type.
