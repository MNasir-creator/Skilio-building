---
title: Python raising exceptions and assertions
summary: Signal problems in your own code with raise, create custom exception classes, re-raise and chain errors, and use assert for sanity checks.
chapter: Files and errors
minutes: 10
quiz:
  - q: "What does `raise ValueError(\"Age must be positive\")` do?"
    kind: single
    options: ["Prints a warning and continues", "Stops the function by raising a ValueError with that message", "Returns False"]
    correct: [1]
    explain: "raise creates an exception; unless someone catches it, the program stops with that message."
  - q: "How do you create your own exception type?"
    kind: single
    options: ["def MyError():", "class MyError(Exception): pass", "exception MyError"]
    correct: [1]
    explain: "Custom exceptions are classes that inherit from Exception."
  - q: "What does a bare `raise` inside an except block do?"
    kind: single
    options: ["Raises a new empty error", "Re-raises the exception that is currently being handled", "Nothing"]
    correct: [1]
    explain: "A bare raise passes the same exception on, after you have, for example, logged it."
  - q: "What happens when `assert total >= 0` is false?"
    kind: single
    options: ["Nothing", "An AssertionError is raised", "total is set to 0"]
    correct: [1]
    explain: "assert raises AssertionError when its condition is false."
  - q: "Why should you not use assert to check user input?"
    kind: single
    options: ["It is too slow", "Assertions can be switched off with python -O, so the check might not run", "assert only works with numbers"]
    correct: [1]
    explain: "Use if + raise for validation; assert is for internal sanity checks."
---
On the previous page you **handled** exceptions that Python raised. Your own functions also need a way to say "this is not possible". A function that calculates the average of an empty list, a bank account asked to withdraw more than it holds, a form with a negative age: returning a strange value like `-1` or `None` hides the problem, and the caller may not notice. The clear way is to **raise an exception**. This page shows how to raise built-in exceptions, define your own, pass errors on, and use `assert` to catch your own mistakes during development.

## raise

`raise` creates an exception and stops the function immediately, just like Python's own errors:

```python
def set_age(age):
    if age < 0:
        raise ValueError(f"Age cannot be negative (got {age})")
    return age

print(set_age(30))
try:
    set_age(-5)
except ValueError as error:
    print("Error:", error)
```

```text
30
Error: Age cannot be negative (got -5)
```

Pick the built-in exception that best describes the problem:

- `ValueError`: the type is fine, but the value is not allowed.
- `TypeError`: the wrong kind of value was passed.
- `KeyError` / `IndexError`: something was looked up that does not exist.

Write messages that help: say what was expected and what was received.

## Validating input at the start of a function

Checking arguments at the top of a function and raising early keeps the rest of the function simple. This style is called **fail fast**:

```python
def average(values):
    if not isinstance(values, list):
        raise TypeError("values must be a list")
    if not values:
        raise ValueError("cannot average an empty list")
    return sum(values) / len(values)

print(average([4, 8, 9]))
for bad in [[], "123"]:
    try:
        average(bad)
    except (TypeError, ValueError) as error:
        print(type(error).__name__ + ":", error)
```

```text
7.0
ValueError: cannot average an empty list
TypeError: values must be a list
```

Raising beats returning a special value, because an exception cannot be accidentally ignored. If nobody handles it, the program stops and tells you exactly what went wrong.

## Custom exceptions

For errors that belong to your own program, define your own exception classes. A custom exception is a small class that **inherits** from `Exception` (classes and inheritance are explained in the next chapter; here you only need the pattern):

```python
class InsufficientFundsError(Exception):
    """Raised when a withdrawal is larger than the balance."""


def withdraw(balance, amount):
    if amount > balance:
        raise InsufficientFundsError(f"Balance {balance}, asked for {amount}")
    return balance - amount

try:
    withdraw(500, 800)
except InsufficientFundsError as error:
    print("Declined:", error)
```

```text
Declined: Balance 500, asked for 800
```

Custom exceptions let callers catch **exactly** your errors and nothing else. For a larger program, a base class groups related errors:

```python
class ShopError(Exception):
    """Base class for all shop errors."""

class OutOfStockError(ShopError):
    pass

class InvalidCouponError(ShopError):
    pass

def checkout(item, stock, coupon=None):
    if stock.get(item, 0) == 0:
        raise OutOfStockError(f"{item} is out of stock")
    if coupon and coupon != "SAVE10":
        raise InvalidCouponError(f"unknown coupon {coupon!r}")
    return "ordered " + item

stock = {"pen": 3, "bag": 0}
for item, coupon in [("pen", None), ("bag", None), ("pen", "FREE")]:
    try:
        print(checkout(item, stock, coupon))
    except ShopError as error:
        print(type(error).__name__, "-", error)
```

```text
ordered pen
OutOfStockError - bag is out of stock
InvalidCouponError - unknown coupon 'FREE'
```

Catching `ShopError` catches both kinds, because they inherit from it.

## Re-raising

Sometimes you want to react to an error (for example, log it) but still let it continue upwards. A bare `raise` inside an `except` block re-raises the same exception:

```python
def load_score(text):
    try:
        return int(text)
    except ValueError:
        print("log: bad score", repr(text))
        raise

try:
    load_score("ninety")
except ValueError as error:
    print("caller saw:", error)
```

```text
log: bad score 'ninety'
caller saw: invalid literal for int() with base 10: 'ninety'
```

## Chaining: raise ... from

When you turn a low-level error into a clearer, higher-level one, use `raise NewError(...) from error`. The traceback then shows both, so no information is lost:

```python
class ConfigError(Exception):
    pass

def read_port(settings):
    try:
        return int(settings["port"])
    except (KeyError, ValueError) as error:
        raise ConfigError("settings need a numeric 'port'") from error

try:
    read_port({"port": "eighty"})
except ConfigError as error:
    print(error)
    print("caused by:", repr(error.__cause__))
```

```text
settings need a numeric 'port'
caused by: ValueError("invalid literal for int() with base 10: 'eighty'")
```

## assert: sanity checks for programmers

`assert condition, message` raises an `AssertionError` if the condition is false. Use it to state things that **must** be true if your code is correct:

```python
def apply_discount(price, percent):
    new_price = price * (1 - percent / 100)
    assert 0 <= new_price <= price, "discount produced an impossible price"
    return round(new_price, 2)

print(apply_discount(200, 15))
try:
    apply_discount(200, 150)
except AssertionError as error:
    print("Bug found:", error)
```

```text
170.0
Bug found: discount produced an impossible price
```

Assertions are for **catching bugs**, not for checking user input. Python skips all `assert` statements when run with the `-O` (optimise) option, so a validation done with `assert` might silently disappear. For anything that depends on outside data, use `if` and `raise`.

Assertions are also the heart of automated tests. A test is often just a function full of asserts:

```python
def test_apply_discount():
    assert apply_discount(100, 10) == 90.0
    assert apply_discount(80, 0) == 80.0
    assert apply_discount(50, 100) == 0.0

def apply_discount(price, percent):
    return round(price * (1 - percent / 100), 2)

test_apply_discount()
print("all tests passed")
```

```text
all tests passed
```

Tools such as **pytest** find and run functions like this automatically. Writing tests alongside your code is how professional teams make sure changes do not break things.

## Common mistakes

- **Returning `None` or `-1` to signal an error**, which callers easily forget to check. Raise an exception instead.
- **Raising the generic `Exception`.** Choose a specific type or define your own.
- **Using `assert` for input validation.** It can be switched off; use `raise`.
- **Losing the original error** when converting it. Use `raise ... from error`.

## Summary

- `raise SomeError("message")` signals a problem and stops the function.
- Validate arguments early and fail fast with clear messages.
- Define custom exceptions as classes inheriting from `Exception`, grouped under a base class.
- A bare `raise` re-raises; `raise New(...) from error` keeps the original cause.
- `assert` checks internal assumptions and powers automated tests, but is not for user input.
