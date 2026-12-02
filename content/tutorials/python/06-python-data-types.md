---
title: Python data types
summary: The kinds of values Python works with - numbers, text, booleans, None and collections - and how to check them.
chapter: Basics
minutes: 12
quiz:
  - q: "What is the type of `3.0`?"
    kind: single
    options: ["int", "float", "str", "bool"]
    correct: [1]
    explain: "A number with a decimal point is a float, even if the decimals are zero."
  - q: "What is the type of `\"42\"`?"
    kind: single
    options: ["int", "float", "str", "bool"]
    correct: [2]
    explain: "The quotes make it text (a string), even though it looks like a number."
  - q: "Which value means 'no value' in Python?"
    kind: single
    options: ["0", "\"\"", "None", "False"]
    correct: [2]
    explain: "None is a special value that means nothing is there."
  - q: "Which types can be changed after they are created (mutable)? (Choose all that apply.)"
    kind: multiple
    options: ["list", "tuple", "dict", "str"]
    correct: [0, 2]
    explain: "Lists and dictionaries can be changed in place; tuples and strings cannot."
  - q: "What does `isinstance(5, int)` return?"
    kind: single
    options: ["True", "False", "int", "5"]
    correct: [0]
    explain: "isinstance checks whether a value is of a given type; 5 is an int."
---
Every value in Python has a **type**. The type decides what the value is and what you can do with it. You can add two numbers, but you cannot sensibly divide a name by a date. Knowing the main types helps you predict what your code will do, read error messages and choose the right tool for each job. This page gives you a map of the types you will use most; later pages look at each one in detail.

## The built-in types at a glance

| Kind | Type name | Example |
|---|---|---|
| Whole number | `int` | `42`, `-7`, `0` |
| Decimal number | `float` | `3.14`, `-0.5`, `2.0` |
| Text | `str` | `"hello"`, `'Python'` |
| True or false | `bool` | `True`, `False` |
| No value | `NoneType` | `None` |
| Ordered, changeable collection | `list` | `[1, 2, 3]` |
| Ordered, fixed collection | `tuple` | `(1, 2, 3)` |
| Collection of unique items | `set` | `{1, 2, 3}` |
| Key-value pairs | `dict` | `{"name": "Ali", "age": 30}` |

## Checking a type with type()

The `type()` function tells you the type of any value:

```python
print(type(42))
print(type(3.14))
print(type("hello"))
print(type(True))
print(type(None))
```

```text
<class 'int'>
<class 'float'>
<class 'str'>
<class 'bool'>
<class 'NoneType'>
```

The word `class` simply means "type" here. You will learn what classes are near the end of this course.

## Numbers: int and float

Python has two everyday number types. An `int` is a whole number of any size. A `float` has a decimal point:

```python
students = 32          # int
average_mark = 71.4    # float
big = 2 ** 100         # ints can be huge
print(students, average_mark)
print(big)
```

```text
32 71.4
1267650600228229401496703205376
```

Dividing with `/` always gives a float, even when the result is whole:

```python
print(10 / 2)
print(type(10 / 2))
```

```text
5.0
<class 'float'>
```

The numbers page explains the details, including why `0.1 + 0.2` is not exactly `0.3`.

## Text: str

A **string** (`str`) is text: letters, digits, spaces, symbols, even emoji. Put it in single or double quotes; both mean the same thing:

```python
city = "Karachi"
greeting = 'Hello'
code = "A-17"
print(greeting, city, code)
```

```text
Hello Karachi A-17
```

A string that **looks** like a number is still text. `"42"` and `42` are different values:

```python
print("42" + "8")
print(42 + 8)
```

```text
428
50
```

With strings, `+` joins text together; with numbers it adds. This difference causes many beginner bugs, especially with data typed in by users, which always arrives as text.

## True and False: bool

A `bool` (short for Boolean) has only two values, `True` and `False`, written with capital letters. Comparisons produce booleans, and they drive every decision a program makes:

```python
is_member = True
age = 17
print(age >= 18)
print(is_member)
```

```text
False
True
```

## Nothing: None

`None` is a special value that means "no value here". It is used for things that are missing or not decided yet:

```python
middle_name = None
print(middle_name)
print(middle_name is None)
```

```text
None
True
```

To check for `None`, use `is None` rather than `== None`; it is clearer and always correct.

## Collections

Collections hold several values in one variable. Each gets its own pages later; here is a first look:

```python
scores = [70, 85, 92]                  # list: ordered, can change
point = (3, 4)                         # tuple: ordered, fixed
tags = {"python", "data", "python"}    # set: unique items only
person = {"name": "Zara", "age": 29}   # dict: look up by key

print(scores[0])
print(point)
print(len(tags))
print(person["name"])
```

```text
70
(3, 4)
2
Zara
```

Notice that the set kept only one `"python"`: sets throw away duplicates.

## Mutable and immutable

Some types can be **changed** after they are created (**mutable**); others cannot (**immutable**).

- Mutable: `list`, `dict`, `set`
- Immutable: `int`, `float`, `str`, `bool`, `tuple`, `None`

```python
colors = ["red", "green"]
colors.append("blue")   # the same list now has three items
print(colors)

word = "cat"
upper = word.upper()    # creates a NEW string; word is unchanged
print(word, upper)
```

```text
['red', 'green', 'blue']
cat CAT
```

This matters when several names refer to the same list: changing it through one name changes what every name sees. You will see this in action on the lists page.

## Checking a type with isinstance()

`type()` is useful for exploring, but in real code you usually ask "is this value a number?" with `isinstance()`:

```python
value = 3.5
print(isinstance(value, float))
print(isinstance(value, (int, float)))   # either type is fine
print(isinstance("3.5", float))
```

```text
True
True
False
```

`isinstance` accepts a tuple of types, which is handy when several types are acceptable.

## Converting between types

You can convert values with functions named after the types: `int()`, `float()`, `str()` and `bool()`. This is called **casting**, and it has its own page next. A quick preview:

```python
print(int("25") + 5)
print(str(25) + "5")
print(float("2.5") * 2)
```

```text
30
255
5.0
```

## Common mistakes

- **Treating text digits as numbers.** `"5" + 3` is an error, and `"5" + "3"` is `"53"`. Convert with `int()` or `float()` first.
- **Writing `true`, `false` or `none`** in lower case. Python needs `True`, `False` and `None`.
- **Assuming `5 / 1` is an int.** Division with `/` always returns a float.
- **Comparing with `== None`.** Prefer `is None`.

## Summary

- Every value has a type; check it with `type()` or `isinstance()`.
- Numbers are `int` (whole) or `float` (decimal); text is `str`; `bool` is `True` or `False`; `None` means no value.
- Collections: `list`, `tuple`, `set` and `dict`.
- Lists, dicts and sets are mutable; numbers, strings and tuples are immutable.
- The same-looking value can be different types: `42` is not `"42"`.
