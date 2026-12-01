---
title: Python variables
summary: Store values under names, change them, follow the naming rules and avoid the classic beginner traps.
chapter: Basics
minutes: 12
quiz:
  - q: "What does `x = 5` do?"
    kind: single
    options: ["Checks whether x equals 5", "Stores the value 5 under the name x", "Prints 5", "Creates an error because x does not exist"]
    correct: [1]
    explain: "A single = is assignment: it gives the name x the value 5."
  - q: "Which of these are valid variable names? (Choose all that apply.)"
    kind: multiple
    options: ["total_cost", "2nd_place", "_hidden", "my-name"]
    correct: [0, 2]
    explain: "Names may contain letters, digits and underscores but cannot start with a digit; a hyphen is not allowed."
  - q: "After `a = 3` and `a = a + 2`, what is `a`?"
    kind: single
    options: ["3", "5", "a + 2", "An error"]
    correct: [1]
    explain: "The right side is worked out first (3 + 2), then the result is stored back in a."
  - q: "What does `x, y = 1, 2` do?"
    kind: single
    options: ["Stores 1 in x and 2 in y", "Stores (1, 2) in both", "Is an error"]
    correct: [0]
    explain: "Multiple assignment gives each name the value in the same position."
  - q: "Which naming style does Python use for normal variables?"
    kind: single
    options: ["camelCase", "snake_case", "PascalCase", "UPPERCASE"]
    correct: [1]
    explain: "PEP 8 recommends lower case words joined by underscores, like total_price."
---
A **variable** is a name that refers to a value. Think of it as a labelled box: you put something in, and later you use the label to get it back. Variables let a program remember things (a user's name, a running total, today's temperature) and use them again without typing the value each time. Nearly every line of real code uses variables, so it is worth understanding them well.

## Creating a variable

You create a variable by **assigning** a value to a name with a single equals sign:

```python
name = "Sara"
age = 24
height_m = 1.65

print(name)
print(age)
print(height_m)
```

```text
Sara
24
1.65
```

Read `age = 24` as "age **is set to** 24", not "age equals 24". The `=` sign does not compare anything; it stores the value on the right under the name on the left. There is no separate step to declare a variable: it exists as soon as you assign to it.

## Using variables in calculations

Once a value has a name, you can use the name anywhere you would use the value:

```python
price = 250
quantity = 3
discount = 50

total = price * quantity - discount
print("Total to pay:", total)
```

```text
Total to pay: 700
```

This makes programs easier to read and to change. If the price changes, you edit one line and every calculation that uses `price` updates automatically.

## Changing a variable

A variable can be given a new value at any time. The old value is replaced:

```python
status = "draft"
print(status)
status = "published"
print(status)
```

```text
draft
published
```

A very common pattern is to update a variable **based on its own value**:

```python
points = 10
points = points + 5
print(points)
```

```text
15
```

Python first works out the right side (`10 + 5`), then stores the result back in `points`. Python has short forms for this, called **augmented assignment**:

```python
points = 10
points += 5   # same as points = points + 5
points -= 2   # subtract
points *= 3   # multiply
print(points)
```

```text
39
```

## Variables do not have a fixed type

In some languages you must say whether a variable holds a number or text, and it can never change. In Python a variable is just a name, and it can refer to any kind of value. The `type()` function tells you what kind of value a name refers to right now:

```python
value = 42
print(type(value))
value = "forty-two"
print(type(value))
```

```text
<class 'int'>
<class 'str'>
```

This flexibility is convenient, but changing what kind of value a variable holds makes code confusing. Good practice is to keep each variable for one kind of thing.

## Naming rules

Python enforces a few rules for names:

- A name can contain **letters, digits and underscores** (`_`).
- It **cannot start with a digit**: `player1` is fine, `1player` is not.
- No spaces or hyphens: `total cost` and `total-cost` are errors.
- Names are **case-sensitive**: `score` and `Score` are different variables.
- You cannot use Python's **keywords** as names, such as `if`, `for`, `class`, `True` or `def`.

```python-error
2nd_place = "Ali"
# SyntaxError: invalid decimal literal
```

## Naming style: snake_case

Beyond the rules, Python programmers follow a style called **snake_case**: lower-case words joined by underscores.

```python
first_name = "Omar"
items_in_cart = 3
average_score = 81.5
print(first_name, items_in_cart, average_score)
```

```text
Omar 3 81.5
```

Choose names that say what the value **means**. `total_price` is far clearer than `tp` or `x`. A good name is the cheapest documentation you can write.

Names in capital letters, such as `MAX_ATTEMPTS = 3`, are a convention for **constants**: values that should not change while the program runs. Python does not stop you changing them; the capitals are a message to other programmers.

## Assigning several variables at once

Python can assign several names in one line. The values are matched by position:

```python
x, y, z = 10, 20, 30
print(x, y, z)
```

```text
10 20 30
```

You can also give several names the same value:

```python
a = b = c = 0
print(a, b, c)
```

```text
0 0 0
```

A neat use of multiple assignment is **swapping** two values without a temporary variable:

```python
left = "first"
right = "second"
left, right = right, left
print(left, right)
```

```text
second first
```

## A variable must exist before you use it

If you use a name that has not been assigned yet, Python stops with a `NameError`:

```python-error
print(total)
total = 100
# NameError: name 'total' is not defined
```

Remember that Python runs from top to bottom: assign first, then use. Spelling mistakes cause the same error, for example writing `totl` instead of `total`.

## Deleting a variable

`del` removes a name. You rarely need it, but it is good to recognise:

```python-error
temp = 30
del temp
print(temp)
# NameError: name 'temp' is not defined
```

## A worked example

Here variables make a small calculation easy to follow and easy to change:

```python
hours_per_lesson = 0.5
lessons_per_week = 5
weeks = 8

total_hours = hours_per_lesson * lessons_per_week * weeks
print(f"In {weeks} weeks you will study for {total_hours} hours.")
```

```text
In 8 weeks you will study for 20.0 hours.
```

## Common mistakes

- **Confusing `=` and `==`.** One equals sign assigns a value; two equals signs compare values (you will see them on the booleans page).
- **Using a variable before assigning it**, or misspelling its name: both give `NameError`.
- **Putting quotes around a variable name.** `print("name")` prints the word name; `print(name)` prints the value.
- **Using names that hide built-in functions**, such as `list = [1, 2]` or `print = 5`. Afterwards the original function is no longer available in that program.

## Summary

- A variable is a name that refers to a value; create it with `name = value`.
- The right side is worked out first, so `x = x + 1` increases `x` by one. Short forms: `+=`, `-=`, `*=`, `/=`.
- Names use letters, digits and underscores, cannot start with a digit and are case-sensitive.
- Use snake_case and meaningful names; use CAPITALS for constants.
- `a, b = 1, 2` assigns several names at once and `a, b = b, a` swaps them.
- Using a name before it is assigned gives a `NameError`.
