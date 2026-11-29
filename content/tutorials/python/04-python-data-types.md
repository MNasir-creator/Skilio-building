---
title: Python data types
summary: The built-in types and how to check a value's type.
chapter: Basics
minutes: 5
quiz:
  - q: "What is the type of `[1, 2, 3]`?"
    kind: single
    options: ["tuple", "list", "set", "dict"]
    correct: [1]
    explain: "Square brackets create a list."
  - q: "Which function tells you the type of a value?"
    kind: single
    options: ["kind()", "type()", "typeof()"]
    correct: [1]
    explain: "type(x) returns the type of x, for example <class 'int'>."
---
Every value in Python has a **type**. The type decides what you can do with the value.

| Category  | Types                    | Example                  |
|-----------|--------------------------|--------------------------|
| Text      | `str`                    | `"Hello"`                |
| Numbers   | `int`, `float`, `complex`| `20`, `20.5`, `1j`       |
| Sequences | `list`, `tuple`, `range` | `[1, 2]`, `(1, 2)`       |
| Mapping   | `dict`                   | `{"name": "Ali"}`        |
| Sets      | `set`                    | `{1, 2, 3}`              |
| Boolean   | `bool`                   | `True`, `False`          |
| None      | `NoneType`               | `None`                   |

## Checking a type

```python
x = 20.5
print(type(x))
```

```text
<class 'float'>
```

## Setting a specific type

Use the type's name as a function to convert or create a value:

```python
x = str(20)      # "20"
y = int("7")     # 7
z = float(3)     # 3.0
print(x, y, z)
```

You will meet each of these types in detail on the next pages.
