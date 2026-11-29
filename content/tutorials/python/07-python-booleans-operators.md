---
title: Python booleans and operators
summary: True and False, comparisons and logical operators.
chapter: Basics
minutes: 6
quiz:
  - q: "What is `10 > 3 and 2 > 5`?"
    kind: single
    options: ["True", "False"]
    correct: [1]
    explain: "and is True only when both sides are True. 2 > 5 is False."
  - q: "Which values are falsy (count as False)? Choose all that apply."
    kind: multiple
    options: ["0", "\"\" (empty string)", "\"False\" (a string)", "[] (empty list)"]
    correct: [0, 1, 3]
    explain: "Zero, empty strings and empty collections are falsy. A non-empty string like \"False\" is truthy."
---
A **boolean** has one of two values: `True` or `False`. Comparisons produce booleans:

```python
print(10 > 9)   # True
print(10 == 9)  # False
print(10 != 9)  # True
```

## Comparison operators

| Operator | Meaning                  |
|----------|--------------------------|
| `==`     | equal to                 |
| `!=`     | not equal to             |
| `>` `<`  | greater / less than      |
| `>=` `<=`| at least / at most       |

## Logical operators

```python
x = 7
print(x > 5 and x < 10)  # True: both are True
print(x > 5 or x > 100)  # True: at least one is True
print(not x > 5)         # False: reverses the result
```

## Truthy and falsy values

Any value can be tested as a boolean with `bool()`. These are **falsy**: `False`, `None`, `0`, `0.0`, `""`, `[]`, `()`, `{}`. Almost everything else is **truthy**.

```python
print(bool("Hi"))  # True
print(bool(""))    # False
print(bool([0]))   # True: the list is not empty
```

## Membership

`in` checks whether a value is inside a collection or a string:

```python
print("a" in "data")      # True
print(3 in [1, 2, 3])     # True
```
