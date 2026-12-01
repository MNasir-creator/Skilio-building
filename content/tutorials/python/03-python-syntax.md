---
title: Python syntax and comments
summary: The grammar of Python - statements, indentation, blocks, case sensitivity and comments.
chapter: Getting started
minutes: 12
quiz:
  - q: "What does Python use to show which lines belong to a block (for example, inside an if)?"
    kind: single
    options: ["Curly braces { }", "Indentation (spaces at the start of the line)", "The word END", "Semicolons"]
    correct: [1]
    explain: "Python uses indentation. Every line in a block must be indented by the same amount."
  - q: "How many spaces does the official Python style guide recommend for one level of indentation?"
    kind: single
    options: ["2", "3", "4", "8"]
    correct: [2]
    explain: "PEP 8, the Python style guide, recommends 4 spaces per level."
  - q: "Are `score` and `Score` the same name in Python?"
    kind: single
    options: ["Yes", "No, Python is case-sensitive"]
    correct: [1]
    explain: "Upper and lower case letters are different, so these are two separate names."
  - q: "Which line is a comment?"
    kind: single
    options: ["// total", "<!-- total -->", "# total", "-- total"]
    correct: [2]
    explain: "Python comments start with #."
  - q: "What must come at the end of a line that starts a block, such as `if x > 3`?"
    kind: single
    options: ["A semicolon ;", "A colon :", "A full stop .", "Nothing"]
    correct: [1]
    explain: "Lines that open a block (if, for, while, def, class...) end with a colon, and the block below is indented."
---
Every language has rules about how sentences are put together. In English we start sentences with a capital letter and end them with a full stop. Python has its own rules, called **syntax**. They are short and consistent, and once you know them you can read almost any Python program. This page covers the rules you will use on every single page of this course.

## Statements: one instruction per line

A **statement** is one complete instruction, such as "store this value" or "print this". In Python, each statement usually goes on its own line:

```python
city = "Lahore"
population = 13_000_000
print(city)
print(population)
```

```text
Lahore
13000000
```

You may have noticed `13_000_000`. Python lets you put underscores inside long numbers to make them easier to read. They do not change the value.

Other languages often end each statement with a semicolon (`;`). Python does not need them. You *can* put two statements on one line with a semicolon, but it makes code harder to read, so professional Python code almost never does it.

## Indentation: Python's way of grouping

Some statements control other statements. An `if` statement, for example, decides whether a group of lines should run. Python needs to know **which** lines belong to that group. Many languages use curly braces `{ }` for this. Python uses **indentation**: the spaces at the start of a line.

```python
temperature = 31

if temperature > 30:
    print("It is hot today.")
    print("Drink plenty of water.")

print("Have a good day.")
```

```text
It is hot today.
Drink plenty of water.
Have a good day.
```

The two indented lines form a **block**: they run only when the temperature is above 30. The last line is not indented, so it is outside the block and always runs. Change `temperature` to `20` with Try it yourself and you will see only the last line printed.

The rules for indentation are simple:

1. A line that starts a block ends with a **colon** `:`.
2. Every line inside the block is indented by the **same** amount.
3. The block ends when the indentation goes back.

The Python style guide (called **PEP 8**) recommends **4 spaces** per level. Code editors insert 4 spaces automatically when you press Tab in a Python file.

## Blocks inside blocks

Blocks can contain other blocks. Each level is indented a further 4 spaces:

```python
score = 85
submitted = True

if submitted:
    print("Your work was received.")
    if score >= 80:
        print("Excellent result!")
    print("Thanks for submitting.")
```

```text
Your work was received.
Excellent result!
Thanks for submitting.
```

Read the indentation like the outline of a document: the further right a line is, the deeper it is nested.

## When indentation goes wrong

Because indentation has meaning, getting it wrong is an error, not just untidy code. Here the second line should be indented:

```python-error
if 5 > 2:
print("Five is greater than two")
# IndentationError: expected an indented block after 'if' statement on line 1
```

And here two lines in the same block use different amounts of space:

```python-error
if 5 > 2:
    print("Five is greater")
      print("than two")
# IndentationError: unexpected indent
```

When you see `IndentationError`, look at the start of the line Python points to and make it line up with the lines around it.

## Python is case-sensitive

Upper-case and lower-case letters are **different** in Python. `total`, `Total` and `TOTAL` are three separate names:

```python
total = 10
Total = 20
print(total)
print(Total)
```

```text
10
20
```

The same applies to Python's own words. The function is `print`, never `Print` or `PRINT`. Keywords such as `if`, `for` and `True` must be written exactly as shown.

## Comments

A **comment** begins with `#`. Python ignores the `#` and everything after it on that line.

```python
# Monthly budget for a student
rent = 400      # paid on the 1st
food = 150
transport = 60

print(rent + food + transport)
```

```text
610
```

Comments are for people. Use them to explain **why** a line exists or to give context that the code cannot show, for example where a number comes from. Do not repeat what the code already says: `x = 5  # set x to 5` adds nothing.

### Commenting out code

Programmers often put `#` in front of a line to switch it off temporarily while testing:

```python
print("This line runs.")
# print("This line is switched off.")
print("So does this one.")
```

```text
This line runs.
So does this one.
```

### Multi-line notes

Python has no special syntax for multi-line comments. Use a `#` at the start of each line:

```python
# This program calculates the average mark
# for one student across three tests.
marks = [72, 85, 90]
print(sum(marks) / len(marks))
```

```text
82.33333333333333
```

You will sometimes see text in triple quotes (`"""like this"""`) used as a comment. Strictly that is a string that Python creates and then ignores. Its proper use is the **docstring**, which describes a function; you will meet docstrings on the functions page.

## Long lines

PEP 8 suggests keeping lines shorter than about 79 characters, so code is easy to read side by side. Inside brackets, Python lets you continue a statement on the next line:

```python
monthly_costs = (
    400   # rent
    + 150 # food
    + 60  # transport
)
print(monthly_costs)
```

```text
610
```

Lists, function calls and anything else inside `()`, `[]` or `{}` can be split across lines in the same way.

## Blank lines and spaces

Blank lines do not change what a program does; they make it easier to read, like paragraphs in a text. Spaces around operators are also optional but recommended: `total = a + b` is easier to read than `total=a+b`. Following these small conventions makes your code look like everyone else's, which helps when you work in a team.

## Common mistakes

- **Mixing tabs and spaces.** They can look identical but Python treats them differently. Set your editor to insert 4 spaces when you press Tab.
- **Forgetting the colon** at the end of `if`, `for`, `while`, `def` or `class` lines.
- **Indenting a line by accident.** A random extra space at the start of a normal line gives `IndentationError: unexpected indent`.
- **Writing keywords with capitals**, such as `If` or `true`. They must be `if` and `True`.

## Summary

- Each statement normally goes on its own line; no semicolons are needed.
- A line that opens a block ends with `:`, and the block below is indented, usually by 4 spaces.
- Indentation is part of the syntax: wrong indentation is an error.
- Python is case-sensitive: `name` and `Name` are different.
- Comments start with `#` and explain your code to people.
- Inside brackets, a long statement can continue on the next line.
