---
title: Python functions
summary: Define reusable code with parameters, defaults and return values.
chapter: Functions
minutes: 8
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
---
A **function** is a named block of code you can run many times. Define it with `def`:

```python
def greet():
    print("Hello!")

greet()
greet()
```

## Parameters and arguments

Values you pass into a function are called **arguments**; the names that receive them are **parameters**.

```python
def greet(name):
    print(f"Hello, {name}!")

greet("Hina")
greet("Bilal")
```

## Returning a value

`return` sends a result back to the caller:

```python
def area(width, height):
    return width * height

room = area(4, 5)
print(room)  # 20
```

A function without `return` returns `None`.

## Default values

```python
def greet(name="friend"):
    return f"Hi {name}"

print(greet())        # Hi friend
print(greet("Sana"))  # Hi Sana
```

## Keyword arguments

You can name arguments when you call a function, in any order:

```python
def describe(name, role):
    return f"{name} is a {role}"

print(describe(role="mentor", name="Zara"))
```

## A useful example

```python
def average(numbers):
    if not numbers:
        return 0
    return sum(numbers) / len(numbers)

print(average([70, 80, 90]))  # 80.0
```

## Docstrings

Describe what a function does in a string on its first line:

```python
def average(numbers):
    """Return the mean of a list of numbers (0 for an empty list)."""
    ...
```

You have finished the Python tutorial. Continue with **NumPy** to work with numbers at scale.
