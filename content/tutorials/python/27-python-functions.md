---
title: Python functions
summary: Package code under a name - define functions, pass in values, return results, add defaults and document them.
chapter: Functions
minutes: 13
quiz:
  - q: "Which keyword defines a function?"
    kind: single
    options: ["function", "def", "fn", "define"]
    correct: [1]
    explain: "Functions are defined with def name(parameters):"
  - q: "What does a function return if it has no return statement?"
    kind: single
    options: ["0", "An empty string", "None"]
    correct: [2]
    explain: "Without return, a function returns None."
  - q: "With `def greet(name=\"friend\"): return \"Hi \" + name`, what is `greet()`?"
    kind: single
    options: ["\"Hi \"", "\"Hi friend\"", "An error"]
    correct: [1]
    explain: "name has a default value, so greet() uses \"friend\"."
  - q: "What is the difference between a parameter and an argument?"
    kind: single
    options: ["There is none", "A parameter is the name in the definition; an argument is the value passed in a call", "Arguments are only for numbers"]
    correct: [1]
    explain: "In def area(w, h), w and h are parameters; in area(3, 4), 3 and 4 are arguments."
  - q: "What happens to the code after a `return` statement in the same block?"
    kind: single
    options: ["It runs after returning", "It never runs: return ends the function", "It runs first"]
    correct: [1]
    explain: "return immediately ends the function and sends the value back."
---
A **function** is a named block of code that does one job. You have been **calling** functions since the first page: `print()`, `len()` and `sum()` are all functions that someone else wrote. Now you will write your own. Functions are the main tool for organising programs: they let you write a piece of logic once and use it many times, give that logic a clear name, and test it on its own. Nearly every professional Python file is a collection of functions (and classes, which are built from functions).

## Defining and calling a function

Use `def`, a name, brackets and a colon. The indented block is the function's **body**:

```python
def say_hello():
    print("Hello!")
    print("Welcome to the course.")

say_hello()
say_hello()
```

```text
Hello!
Welcome to the course.
Hello!
Welcome to the course.
```

Defining a function does not run it. The body runs only when you **call** the function by writing its name followed by brackets. You can call it as many times as you like.

Function names follow the same rules as variable names; by convention they are lower-case with underscores and usually start with a verb: `calculate_total`, `send_email`, `is_valid`.

## Parameters and arguments

A function becomes useful when you can give it information. Names listed in the brackets are **parameters**; the values you pass when calling are **arguments**:

```python
def greet(name):
    print(f"Hello, {name}!")

greet("Hina")
greet("Bilal")
```

```text
Hello, Hina!
Hello, Bilal!
```

A function can take several parameters. Arguments are matched to parameters by **position**:

```python
def describe(name, course, level):
    print(f"{name} is studying {course} at level {level}.")

describe("Sara", "Python", 3)
```

```text
Sara is studying Python at level 3.
```

## Returning a value

Printing shows a value to a person; **returning** gives a value back to the code that called the function, so it can be stored or used in further calculations:

```python
def area(width, height):
    return width * height

room = area(4, 5)
print(room)
print(area(2, 3) + area(1, 1))
```

```text
20
7
```

`return` ends the function immediately; any lines after it in the same block never run.

### Printing versus returning

This difference confuses many beginners. Compare:

```python
def add_print(a, b):
    print(a + b)

def add_return(a, b):
    return a + b

x = add_print(2, 3)
y = add_return(2, 3)
print("x is", x)
print("y is", y)
```

```text
5
x is None
y is 5
```

`add_print` showed the answer but gave nothing back, so `x` is `None`. As a rule, functions that calculate something should **return** it, and let the caller decide whether to print it.

### Returning several values

Return several values separated by commas; Python packs them into a tuple, which the caller can unpack:

```python
def stats(numbers):
    return min(numbers), max(numbers), sum(numbers) / len(numbers)

low, high, mean = stats([12, 7, 30, 21])
print(low, high, mean)
```

```text
7 30 17.5
```

### Early return

A `return` inside an `if` lets a function stop as soon as it knows the answer. This keeps the rest of the code un-nested:

```python
def grade(score):
    if score < 0 or score > 100:
        return "invalid"
    if score >= 80:
        return "A"
    if score >= 60:
        return "B"
    return "C"

print(grade(85), grade(61), grade(40), grade(120))
```

```text
A B C invalid
```

## Default values

Give a parameter a default value with `=`. The argument then becomes optional:

```python
def price_with_tax(price, rate=0.17):
    return round(price * (1 + rate), 2)

print(price_with_tax(100))
print(price_with_tax(100, 0.05))
```

```text
117.0
105.0
```

Parameters with defaults must come **after** those without.

## Keyword arguments

When calling, you can name the arguments. Order then does not matter, and calls with several values become much easier to read:

```python
def make_account(username, role="learner", active=True):
    return f"{username} ({role}, {'active' if active else 'inactive'})"

print(make_account("hina"))
print(make_account("omar", role="mentor"))
print(make_account(active=False, username="lina"))
```

```text
hina (learner, active)
omar (mentor, active)
lina (learner, inactive)
```

The next page covers arguments in depth, including functions that accept any number of values.

## Docstrings

A **docstring** is a string on the first line of a function that explains what it does. Editors show it when you hover over the function, and `help()` prints it:

```python
def average(numbers):
    """Return the mean of a list of numbers, or 0 for an empty list."""
    if not numbers:
        return 0
    return sum(numbers) / len(numbers)

print(average([70, 80, 90]))
print(average([]))
print(average.__doc__)
```

```text
80.0
0
Return the mean of a list of numbers, or 0 for an empty list.
```

A good docstring says what goes in, what comes out and anything surprising (here: what happens with an empty list).

## Why functions matter

Compare a script that repeats the same calculation with one that uses a function:

```python
def monthly_payment(amount, months, yearly_rate):
    """Fixed monthly payment for a loan."""
    r = yearly_rate / 12
    if r == 0:
        return amount / months
    return amount * r / (1 - (1 + r) ** -months)

for months in (12, 24, 36):
    print(months, "months:", round(monthly_payment(500000, months, 0.12), 2))
```

```text
12 months: 44424.39
24 months: 23536.74
36 months: 16607.15
```

The formula is written once, has a clear name, and is used three times. If it needs fixing, there is one place to fix it. This is the "don't repeat yourself" (DRY) principle.

## Functions calling functions

Functions can use other functions. Building small functions and combining them is how large programs stay understandable:

```python
def clean(name):
    return name.strip().title()

def initials(name):
    return "".join(part[0] for part in clean(name).split())

print(initials("  amina khan "))
print(initials("bilal ahmed qureshi"))
```

```text
AK
BAQ
```

## Common mistakes

- **Forgetting the brackets when calling.** `say_hello` without `()` refers to the function but does not run it.
- **Printing instead of returning**, then trying to use the result (which is `None`).
- **Calling a function before defining it** in a script. Define functions near the top.
- **Wrong number of arguments.** Python raises `TypeError: missing 1 required positional argument`.
- **Using a mutable default**, such as `def add(item, items=[])`. The same list is shared between calls; use `None` and create the list inside the function (explained on the next page).

## Summary

- Define a function with `def name(parameters):` and an indented body; call it with `name(arguments)`.
- `return` sends a value back and ends the function; without it, the function returns `None`.
- Return several values as a tuple and unpack them.
- Default values make parameters optional; keyword arguments make calls clear.
- Docstrings document what a function does.
- Small, well-named functions make code reusable, testable and easy to read.
