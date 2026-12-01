---
title: Python errors and exceptions
summary: Read error messages and tracebacks, handle problems with try, except, else and finally, and choose which errors to catch.
chapter: Files and errors
minutes: 13
quiz:
  - q: "Which error do you get from `int(\"abc\")`?"
    kind: single
    options: ["TypeError", "ValueError", "NameError", "SyntaxError"]
    correct: [1]
    explain: "The type (str) is acceptable to int(), but this particular value cannot be converted, so it is a ValueError."
  - q: "When does the `else` block of a try statement run?"
    kind: single
    options: ["Always", "Only if an exception happened", "Only if no exception happened in the try block"]
    correct: [2]
    explain: "else runs when the try block finished without raising."
  - q: "When does `finally` run?"
    kind: single
    options: ["Only on success", "Only on error", "Always, whether or not there was an error"]
    correct: [2]
    explain: "finally is for clean-up that must always happen."
  - q: "Why is a bare `except:` (catching everything) usually a bad idea?"
    kind: single
    options: ["It is slower", "It hides real bugs, including typos, and even Ctrl+C", "It is a syntax error"]
    correct: [1]
    explain: "Catch only the specific errors you expect and know how to handle."
  - q: "In a traceback, where is the line that actually failed?"
    kind: single
    options: ["At the top", "At the bottom, just above the error message", "It is not shown"]
    correct: [1]
    explain: "Read a traceback from the bottom up: the last lines show the failing line and the error."
---
Things go wrong in every program: a user types letters where a number was expected, a file is missing, a network request times out, data has a value nobody planned for. When Python hits a problem it cannot continue from, it **raises an exception**: it stops and reports an error. An unhandled exception ends the program. With `try` and `except`, you can **handle** expected problems gracefully instead: show a helpful message, use a default value, or try again. This page also teaches you to read error messages, which is one of the most valuable skills a programmer has.

## Two kinds of errors

**Syntax errors** happen before the program runs: Python cannot even understand the code. A missing bracket or colon is a syntax error, and you fix it by correcting the code.

**Exceptions** happen while the program runs, when an operation is not possible with the values it gets:

```python-error
numbers = [1, 2, 3]
print(numbers[10])
# IndexError: list index out of range
```

## Reading a traceback

When an exception is not handled, Python prints a **traceback**:

```text
Traceback (most recent call last):
  File "report.py", line 7, in <module>
    print(average([]))
  File "report.py", line 3, in average
    return sum(values) / len(values)
ZeroDivisionError: division by zero
```

Read it **from the bottom up**:

1. The last line names the exception type (`ZeroDivisionError`) and describes the problem.
2. The lines above show where it happened: line 3, inside the function `average`.
3. Further up you see who called that function (line 7).

Most of the time the bottom two lines tell you exactly what to fix.

## Common exception types

| Exception | Typical cause |
|---|---|
| `NameError` | using a name that does not exist (often a typo) |
| `TypeError` | an operation on the wrong type, such as `"a" + 1` |
| `ValueError` | the right type but a bad value, such as `int("abc")` |
| `IndexError` | a list index that is out of range |
| `KeyError` | a dictionary key that does not exist |
| `AttributeError` | a method or attribute the object does not have |
| `ZeroDivisionError` | dividing by zero |
| `FileNotFoundError` | opening a file that does not exist |

## try and except

Put code that might fail in a `try` block, and the handling code in an `except` block:

```python
def to_int(text):
    try:
        return int(text)
    except ValueError:
        print(f"Could not convert {text!r}; using 0")
        return 0

print(to_int("42"))
print(to_int("forty-two"))
```

```text
42
Could not convert 'forty-two'; using 0
0
```

If the code in `try` runs without problems, the `except` block is skipped. If a `ValueError` happens, Python jumps straight to the `except` block, and the program carries on afterwards.

## Catching specific exceptions

Always name the exception you expect. You can have several `except` blocks for different problems, or catch several types in one tuple:

```python
def safe_divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return "cannot divide by zero"
    except TypeError:
        return "numbers only, please"

print(safe_divide(10, 4))
print(safe_divide(10, 0))
print(safe_divide(10, "two"))
```

```text
2.5
cannot divide by zero
numbers only, please
```

```python
data = {"price": "12.5"}
for key in ["price", "quantity"]:
    try:
        value = float(data[key])
        print(key, value)
    except (KeyError, ValueError):
        print(key, "is missing or not a number")
```

```text
price 12.5
quantity is missing or not a number
```

## Getting the error details

`except SomeError as error` gives you the exception object, whose text explains what went wrong:

```python
try:
    int("12abc")
except ValueError as error:
    print("Problem:", error)
    print("Type:", type(error).__name__)
```

```text
Problem: invalid literal for int() with base 10: '12abc'
Type: ValueError
```

## else and finally

A full `try` statement can have four parts:

- `try`: the code that might fail.
- `except`: runs if a matching error happened.
- `else`: runs if **no** error happened.
- `finally`: runs **always**, error or not.

```python
def read_number(text):
    try:
        value = float(text)
    except ValueError:
        print(f"{text!r}: not a number")
    else:
        print(f"{text!r}: ok, doubled is {value * 2}")
    finally:
        print("checked", repr(text))

read_number("3.5")
read_number("x")
```

```text
'3.5': ok, doubled is 7.0
checked '3.5'
'x': not a number
checked 'x'
```

Keep the `try` block small, containing only the line that can fail; put the rest in `else`. `finally` is for clean-up that must always happen, such as closing a connection (for files, `with` already does this for you).

## Catching too much

It can be tempting to catch everything with a bare `except:` or `except Exception:`. Doing so hides real bugs. In this example, a typo is silently swallowed:

```python
def total_price(items):
    try:
        return sum(item["price"] for item in itmes)   # typo: itmes
    except Exception:
        return 0

print(total_price([{"price": 5}]))
```

```text
0
```

The function returns a wrong answer instead of reporting the `NameError`. Catch only the exceptions you expect and can handle properly; let everything else crash loudly, so you can find and fix it.

## Handling errors in loops

In batch jobs, one bad record should not stop everything. Catch the error per item, record it, and carry on:

```python
rows = ["12", "7", "abc", "30", ""]
good, bad = [], []
for row in rows:
    try:
        good.append(int(row))
    except ValueError:
        bad.append(row)
print("sum:", sum(good))
print("skipped:", bad)
```

```text
sum: 49
skipped: ['abc', '']
```

## Asking forgiveness or permission

There are two styles of dealing with possible problems:

- **Look before you leap**: check first (`if key in data:`).
- **Easier to ask forgiveness than permission**: just try it, and handle the exception.

```python
stock = {"pens": 10}

# check first
if "books" in stock:
    print(stock["books"])
else:
    print("no books")

# try it
try:
    print(stock["books"])
except KeyError:
    print("no books")
```

```text
no books
no books
```

Both are fine. Python programmers often prefer `try`/`except` when the problem is rare, and checks when the situation is common or cheap to test.

## Common mistakes

- **Catching everything** with `except:` or `except Exception:`, which hides bugs.
- **Putting too much code in `try`**, so you cannot tell which line failed.
- **Silently ignoring errors** with `except: pass`. At least log or print what went wrong.
- **Reading a traceback from the top.** The useful information is at the bottom.

## Summary

- Syntax errors stop a program before it runs; exceptions happen while it runs.
- Read tracebacks from the bottom up: exception type, message, failing line.
- `try` / `except SpecificError` handles expected problems; `as error` gives details.
- `else` runs when no error happened; `finally` always runs.
- Catch only the errors you expect; let unexpected ones surface.
