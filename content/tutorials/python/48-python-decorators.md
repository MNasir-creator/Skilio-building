---
title: Python decorators
summary: Functions as values, closures, and decorators that add behaviour such as timing, logging, caching and validation to existing functions.
chapter: Advanced
minutes: 12
quiz:
  - q: "What does the `@timer` line above a function do?"
    kind: single
    options: ["Calls timer once when the program starts", "Replaces the function with timer(function)", "Comments out the function"]
    correct: [1]
    explain: "@timer is shorthand for func = timer(func)."
  - q: "Why does a decorator's wrapper usually accept `*args, **kwargs`?"
    kind: single
    options: ["To make it faster", "So it can pass any arguments through to the original function", "It is required by Python"]
    correct: [1]
    explain: "The wrapper does not know the decorated function's parameters, so it forwards everything."
  - q: "What does `functools.wraps` fix?"
    kind: single
    options: ["Errors in the decorator", "The wrapped function keeps its original name and docstring", "Makes the decorator run twice"]
    correct: [1]
    explain: "Without wraps, the decorated function's __name__ would be 'wrapper'."
  - q: "Can a function be stored in a variable and passed to another function?"
    kind: single
    options: ["No", "Yes, functions are values like any other"]
    correct: [1]
    explain: "Functions are objects; that is what makes decorators possible."
  - q: "Which built-in decorator caches results of expensive calls?"
    kind: single
    options: ["@functools.lru_cache", "@property", "@staticmethod"]
    correct: [0]
    explain: "lru_cache remembers results for arguments it has seen before."
---
You have already used decorators without writing one: `@property`, `@classmethod`, `@dataclass` and `@lru_cache`. A **decorator** wraps a function (or class) to add behaviour, such as timing it, logging calls, checking permissions or caching results, without changing the function's own code. Web frameworks use them to connect URLs to functions, and testing tools use them to mark tests. Writing your own decorators requires one idea that may be new: functions are values, just like numbers and strings.

## Functions are values

A function can be stored in a variable, kept in a list, passed to another function and returned from a function:

```python
def shout(text):
    return text.upper() + "!"

def whisper(text):
    return text.lower() + "..."

speak = shout                       # no brackets: the function itself
print(speak("hello"))
for style in [shout, whisper]:
    print(style("Python"))

def apply(func, value):
    return func(value)

print(apply(whisper, "QUIET"))
```

```text
HELLO!
PYTHON!
python...
quiet...
```

Functions that take or return other functions are called **higher-order functions**. You used them already: `sorted(..., key=len)` takes the function `len` as an argument.

## Functions inside functions, and closures

A function can define another function inside it and return it. The inner function **remembers** the variables of the outer one, even after the outer function has finished. This is a **closure**:

```python
def make_multiplier(factor):
    def multiply(number):
        return number * factor
    return multiply

double = make_multiplier(2)
triple = make_multiplier(3)
print(double(10), triple(10))
```

```text
20 30
```

Decorators are built from exactly this pattern.

## A first decorator

A decorator is a function that takes a function and returns a new function, usually a **wrapper** that does something extra and then calls the original:

```python
def announce(func):
    def wrapper():
        print("Before", func.__name__)
        func()
        print("After", func.__name__)
    return wrapper

def say_hello():
    print("Hello!")

say_hello = announce(say_hello)
say_hello()
```

```text
Before say_hello
Hello!
After say_hello
```

`announce(say_hello)` returned `wrapper`, which we stored under the old name. Now every call to `say_hello` goes through the wrapper.

## The @ syntax

Writing `func = decorator(func)` after every definition is clumsy, so Python provides the `@` shortcut. These two forms do exactly the same thing:

```python
def announce(func):
    def wrapper():
        print("Before", func.__name__)
        func()
        print("After", func.__name__)
    return wrapper

@announce
def say_goodbye():
    print("Goodbye!")

say_goodbye()
```

```text
Before say_goodbye
Goodbye!
After say_goodbye
```

## Passing arguments through

The wrapper above only works for functions with no parameters. A general-purpose decorator accepts any arguments with `*args` and `**kwargs`, passes them on, and **returns** the original function's result:

```python
import functools

def log_calls(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        result = func(*args, **kwargs)
        print(f"{func.__name__}{args} -> {result}")
        return result
    return wrapper

@log_calls
def add(a, b):
    """Add two numbers."""
    return a + b

total = add(2, 3)
add(10, b=5)
print(total)
print(add.__name__, "-", add.__doc__)
```

```text
add(2, 3) -> 5
add(10,) -> 15
5
add - Add two numbers.
```

`functools.wraps(func)` copies the original function's name and docstring onto the wrapper. Without it, `add.__name__` would say `wrapper`, which confuses debugging tools and documentation. Always use it.

## Practical decorators

### Timing

```python
import functools
import time

def timer(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        elapsed = time.perf_counter() - start
        wrapper.last_seconds = elapsed
        return result
    return wrapper

@timer
def slow_sum(n):
    return sum(range(n))

print(slow_sum(1_000_000))
print(slow_sum.last_seconds < 5)
```

```text
499999500000
True
```

(In a real program you would print or log the time; here it is stored so the example's output does not change from run to run.)

### Validation

A decorator can check arguments before the function runs:

```python
import functools

def positive_only(func):
    @functools.wraps(func)
    def wrapper(*args):
        if any(a <= 0 for a in args):
            raise ValueError(f"{func.__name__} needs positive numbers, got {args}")
        return func(*args)
    return wrapper

@positive_only
def rectangle_area(w, h):
    return w * h

print(rectangle_area(3, 4))
try:
    rectangle_area(3, -1)
except ValueError as error:
    print(error)
```

```text
12
rectangle_area needs positive numbers, got (3, -1)
```

### Caching

`functools.lru_cache` (or `functools.cache`) remembers the results of previous calls, so repeated calls with the same arguments return instantly:

```python
import functools

calls = 0

@functools.cache
def exchange_rate(currency):
    global calls
    calls += 1                     # pretend this is a slow network request
    return {"USD": 280.5, "EUR": 302.1}[currency]

for c in ["USD", "EUR", "USD", "USD"]:
    exchange_rate(c)
print("real lookups:", calls)
```

```text
real lookups: 2
```

## Decorators with their own arguments

To configure a decorator, as in `@retry(times=3)`, add one more layer: a function that takes the settings and **returns** the decorator:

```python
import functools

def repeat(times):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            return [func(*args, **kwargs) for _ in range(times)]
        return wrapper
    return decorator

@repeat(times=3)
def greet(name):
    return f"Hi {name}"

print(greet("Hina"))
```

```text
['Hi Hina', 'Hi Hina', 'Hi Hina']
```

`@repeat(times=3)` first calls `repeat(3)`, which returns `decorator`, which is then applied to `greet`.

## Stacking decorators

Several decorators can be applied to one function. They apply from the bottom up: the one nearest the function wraps it first.

```python
import functools

def bold(func):
    @functools.wraps(func)
    def wrapper():
        return "**" + func() + "**"
    return wrapper

def shout(func):
    @functools.wraps(func)
    def wrapper():
        return func().upper()
    return wrapper

@bold
@shout
def message():
    return "well done"

print(message())
```

```text
**WELL DONE**
```

## Common mistakes

- **Forgetting to return the wrapper** from the decorator, so the function becomes `None`.
- **Forgetting to return the result** inside the wrapper, so the decorated function always returns `None`.
- **Calling the function in the decorator line**, as in `@announce()` for a decorator that takes no settings.
- **Leaving out `functools.wraps`**, which loses the function's name and docstring.

## Summary

- Functions are values: they can be stored, passed and returned.
- A closure is an inner function that remembers the outer function's variables.
- A decorator takes a function and returns a wrapper; `@decorator` applies it.
- Wrappers should accept `*args, **kwargs`, return the result and use `functools.wraps`.
- Common uses: timing, logging, validation and caching (`functools.cache` / `lru_cache`).
- Decorators with settings need one extra layer; stacked decorators apply bottom up.
