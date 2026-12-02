---
title: Python type conversion (casting)
summary: Convert values between int, float, str and bool safely, and handle text that is not a valid number.
chapter: Basics
minutes: 10
quiz:
  - q: "What is `int(\"12\") + 3`?"
    kind: single
    options: ["\"123\"", "15", "An error", "12.3"]
    correct: [1]
    explain: "int(\"12\") turns the text into the number 12, and 12 + 3 = 15."
  - q: "What happens with `int(\"12.5\")`?"
    kind: single
    options: ["12", "13", "12.5", "ValueError"]
    correct: [3]
    explain: "int() cannot read a decimal point in text. Use int(float(\"12.5\")) or float(\"12.5\")."
  - q: "What is `bool(\"False\")`?"
    kind: single
    options: ["True", "False"]
    correct: [0]
    explain: "Any non-empty string is truthy, even the text \"False\"."
  - q: "Which values are falsy? (Choose all that apply.)"
    kind: multiple
    options: ["0", "\"\"", "[]", "\"0\"", "None"]
    correct: [0, 1, 2, 4]
    explain: "Zero, empty collections, empty strings and None are falsy. \"0\" is a non-empty string, so it is truthy."
  - q: "How do you join the text \"Age: \" with the number 30?"
    kind: single
    options: ["\"Age: \" + 30", "\"Age: \" + str(30)", "\"Age: \" - 30"]
    correct: [1]
    explain: "+ only joins text with text, so convert the number with str() first (or use an f-string)."
---
Data does not always arrive in the type you need. A number typed into a form arrives as text. A value read from a file is text. A price may need to be shown inside a sentence. **Type conversion**, often called **casting**, turns a value of one type into another. Python gives you simple functions for this, named after the types: `int()`, `float()`, `str()` and `bool()`. This page shows how each one behaves and how to deal with values that cannot be converted.

## Why conversion matters

Python will not guess what you mean when types do not match. Adding a number to text is an error:

```python-error
age = "30"
print(age + 1)
# TypeError: can only concatenate str (not "int") to str
```

Convert first and everything works:

```python
age = "30"
print(int(age) + 1)
```

```text
31
```

## int(): to whole numbers

`int()` converts text that contains a whole number, or a float, into an `int`:

```python
print(int("42"))
print(int("  7  "))    # spaces around are fine
print(int("-15"))
print(int(9.99))       # cuts off the decimals
```

```text
42
7
-15
9
```

Remember that `int()` on a float **truncates** (drops the decimal part); it does not round. Use `round()` first if you want rounding:

```python
print(int(2.7), round(2.7))
```

```text
2 3
```

`int()` refuses text with a decimal point or other characters:

```python-error
int("12.5")
# ValueError: invalid literal for int() with base 10: '12.5'
```

To turn `"12.5"` into an int, go through `float()` first: `int(float("12.5"))` gives `12`.

## float(): to decimal numbers

`float()` converts ints and numeric text into floats:

```python
print(float("3.75"))
print(float("10"))
print(float(4))
print(float("1e3"))
```

```text
3.75
10.0
4.0
1000.0
```

## str(): to text

`str()` turns almost anything into text. You need it when joining values with `+`:

```python
score = 87
message = "Your score is " + str(score) + " points."
print(message)
print(str(3.5) + "%")
print(str(True))
```

```text
Your score is 87 points.
3.5%
True
```

In practice, f-strings are usually simpler, because they convert values for you:

```python
score = 87
print(f"Your score is {score} points.")
```

```text
Your score is 87 points.
```

## bool(): truthy and falsy values

`bool()` converts any value to `True` or `False`. The rule is easy to remember: **empty or zero is False; everything else is True**.

```python
print(bool(0), bool(0.0), bool(""), bool([]), bool(None))
print(bool(5), bool(-1), bool("hi"), bool([0]), bool(" "))
```

```text
False False False False False
True True True True True
```

Values that count as `False` are called **falsy**; everything else is **truthy**. Python uses this in `if` statements, so you can write `if name:` to mean "if name is not empty":

```python
name = ""
if name:
    print("Hello,", name)
else:
    print("Please enter your name.")
```

```text
Please enter your name.
```

A classic trap: the text `"False"` is a non-empty string, so it is truthy.

```python
print(bool("False"))
print(bool("0"))
```

```text
True
True
```

To read yes/no answers from text, compare the text instead: `answer.lower() in ("yes", "y", "true")`.

## Implicit conversion

Sometimes Python converts for you, but only when nothing can be lost or confused. The main case is numbers: an int in a calculation with a float becomes a float, and booleans act as 1 and 0:

```python
print(5 + 2.5)
print(True + True)
print(sum([True, False, True, True]))
```

```text
7.5
2
3
```

The last line is a neat trick: summing booleans counts how many are `True`.

## Converting collections

The collection types can be converted too. `list()` turns any collection, including a string, into a list. `set()` removes duplicates. `tuple()` makes a fixed version:

```python
print(list("abc"))
print(list((1, 2, 3)))
print(set([3, 1, 3, 2, 1]))
print(tuple([1, 2]))
```

```text
['a', 'b', 'c']
[1, 2, 3]
{1, 2, 3}
(1, 2)
```

To convert a **list of strings** into numbers, apply `int()` to each item. A list comprehension (covered later) does this in one line:

```python
raw = ["10", "25", "7"]
numbers = [int(x) for x in raw]
print(numbers, sum(numbers))
```

```text
[10, 25, 7] 42
```

## Handling text that is not a number

Real data is messy. If a value might not be a valid number, catch the error with `try`/`except` (explained fully on the exceptions page):

```python
def to_number(text):
    try:
        return float(text)
    except ValueError:
        return None

for value in ["3.5", "12", "abc", ""]:
    print(repr(value), "->", to_number(value))
```

```text
'3.5' -> 3.5
'12' -> 12.0
'abc' -> None
'' -> None
```

`repr()` shows a value the way you would type it in code, with quotes around strings, which is useful when printing values that might be empty.

For whole numbers only, the string method `isdigit()` is a quick check:

```python
print("2026".isdigit(), "20.5".isdigit(), "-3".isdigit())
```

```text
True False False
```

Note that it returns `False` for decimals and negative numbers, so `try`/`except` is the more reliable approach.

## A worked example

Totalling prices that were read from a spreadsheet as text:

```python
prices = ["4.50", "12", "3.25", "0.99"]
total = 0.0
for p in prices:
    total += float(p)
print(f"Items: {len(prices)}, total: {total:.2f}")
```

```text
Items: 4, total: 20.74
```

## Common mistakes

- **Forgetting to convert input.** Anything typed by a user or read from a file is text until you convert it.
- **Calling `int()` on decimal text.** Use `float()` (and then `int()` if you need a whole number).
- **Using `bool("False")`** to read yes/no answers. It is always `True`; compare the text instead.
- **Assuming `int()` rounds.** It truncates: `int(2.9)` is `2`.

## Summary

- `int()`, `float()`, `str()` and `bool()` convert between the basic types.
- `int()` truncates floats and cannot read decimal text; `float()` reads decimal text.
- Empty values, zero and `None` are falsy; everything else is truthy.
- F-strings convert values to text automatically.
- Wrap risky conversions in `try`/`except ValueError` when the data might be invalid.
