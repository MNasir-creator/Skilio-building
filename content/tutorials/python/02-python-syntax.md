---
title: Python syntax and comments
summary: Indentation, statements and comments.
chapter: Getting started
minutes: 6
quiz:
  - q: "What does Python use to group lines into a block?"
    kind: single
    options: ["Curly braces { }", "Indentation", "Semicolons"]
    correct: [1]
    explain: "Python uses indentation (usually four spaces) to show which lines belong to a block."
  - q: "Which line is a comment?"
    kind: single
    options: ["print('# not a comment')", "# This is a comment", "// This is a comment"]
    correct: [1]
    explain: "Comments start with #. Inside quotes, # is just part of a string."
---
## Indentation

Indentation means the spaces at the start of a line. In many languages it is only for readability. In Python it is **part of the syntax**: it shows which lines belong together.

```python
if 5 > 2:
    print("Five is greater than two!")
```

If you forget the indentation, Python stops with an error:

```python
if 5 > 2:
print("Five is greater than two!")  # IndentationError
```

Use **four spaces** per level and be consistent inside a block.

## One statement per line

Each line usually holds one instruction, called a **statement**. You do not need a semicolon at the end.

```python
x = 5
y = 10
print(x + y)
```

## Comments

A comment starts with `#`. Python ignores everything after it on that line.

```python
# Work out the total price
price = 250  # in rupees
print(price * 3)
```

Write comments that explain **why** the code does something, not what every line does.

## Multi-line comments

Python has no special syntax for multi-line comments. Put a `#` at the start of each line:

```python
# This program reads a list of sales
# and prints the best month.
```
