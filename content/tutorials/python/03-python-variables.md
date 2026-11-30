---
title: Python variables
summary: Store values in names and follow the naming rules.
chapter: Basics
minutes: 6
quiz:
  - q: "Which variable name is valid in Python?"
    kind: single
    options: ["2nd_place", "my-score", "total_score", "class"]
    correct: [2]
    explain: "Names may contain letters, digits and underscores, cannot start with a digit, and cannot be a reserved word like class."
  - q: "After `x = 5` and then `x = \"five\"`, what is `x`?"
    kind: single
    options: ["5", "\"five\"", "An error"]
    correct: [1]
    explain: "A variable can point to a new value of any type at any time."
---
A **variable** is a name that points to a value. You create it the first time you assign to it with `=`.

```python
name = "Ayesha"
age = 21
print(name)
print(age)
```

```text
Ayesha
21
```

## No type declarations

You do not tell Python the type of a variable. It works it out, and a variable can later point to a value of another type:

```python
x = 5       # x is an int
x = "five"  # now x is a str
print(x)
```

## Naming rules

- A name must start with a letter or an underscore `_`
- It can contain letters, numbers and underscores only (`A-z`, `0-9`, `_`)
- Names are case-sensitive: `age`, `Age` and `AGE` are three different variables
- It cannot be a reserved word such as `if`, `for` or `class`

```python
my_score = 10      # good: snake_case
_internal = True   # allowed
# 2nd_score = 5    # error: starts with a digit
```

Python programmers write variable names in **snake_case**: lowercase words joined by underscores.

## Many values at once

```python
x, y, z = 1, 2, 3
a = b = c = 0
print(x, y, z, a)
```

```text
1 2 3 0
```
