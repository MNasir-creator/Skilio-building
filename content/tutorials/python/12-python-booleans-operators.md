---
title: Python booleans and comparisons
summary: True and False, comparison operators, and combining conditions with and, or and not.
chapter: Operators
minutes: 12
quiz:
  - q: "What is `5 == 5.0`?"
    kind: single
    options: ["True", "False", "An error"]
    correct: [0]
    explain: "== compares values, and the int 5 and the float 5.0 have the same value."
  - q: "What is `True and False`?"
    kind: single
    options: ["True", "False"]
    correct: [1]
    explain: "and is True only when both sides are True."
  - q: "What is `not (3 > 2)`?"
    kind: single
    options: ["True", "False"]
    correct: [1]
    explain: "3 > 2 is True, and not turns True into False."
  - q: "With `age = 25`, what is `18 <= age < 30`?"
    kind: single
    options: ["True", "False", "An error"]
    correct: [0]
    explain: "Python allows chained comparisons: 18 <= 25 and 25 < 30 are both True."
  - q: "What does `\"\" or \"guest\"` evaluate to?"
    kind: single
    options: ["\"\"", "\"guest\"", "True", "False"]
    correct: [1]
    explain: "or returns the first truthy value. The empty string is falsy, so the result is \"guest\"."
---
Programs make decisions all the time: is the password correct, is the cart empty, did the student pass? Every decision comes down to a question with a yes-or-no answer. In Python those answers are **booleans**: the two values `True` and `False`. This page shows how to produce booleans by **comparing** values, and how to **combine** several conditions into one. These are the building blocks of the `if` statements and loops you will write next.

## The two boolean values

`True` and `False` are Python keywords and must start with a capital letter. They are values like any other, so you can store them in variables:

```python
is_logged_in = True
has_paid = False
print(is_logged_in, has_paid)
print(type(is_logged_in))
```

```text
True False
<class 'bool'>
```

Name boolean variables like questions or states: `is_valid`, `has_access`, `can_edit`. Then the code reads naturally: `if has_access:`.

## Comparison operators

A comparison asks a question about two values and answers with `True` or `False`:

| Operator | Meaning |
|---|---|
| `==` | equal to |
| `!=` | not equal to |
| `<` | less than |
| `>` | greater than |
| `<=` | less than or equal to |
| `>=` | greater than or equal to |

```python
score = 72
print(score == 72)
print(score != 50)
print(score > 80)
print(score >= 72)
print(score < 100)
```

```text
True
True
False
True
True
```

Note the double equals sign. `=` assigns a value; `==` compares two values. Mixing them up is one of the most common mistakes in all programming languages.

Comparisons work on text too. Strings are equal only if every character matches, including case:

```python
password = "Secret123"
print(password == "secret123")
print(password.lower() == "secret123")
print(len(password) >= 8)
```

```text
False
True
True
```

Numbers of different types compare by value, so `5 == 5.0` is `True`. Text and numbers are never equal: `"5" == 5` is `False`.

```python
print(5 == 5.0)
print("5" == 5)
```

```text
True
False
```

## Chained comparisons

Python lets you chain comparisons, just like in maths. `a < b < c` means "a is less than b, and b is less than c":

```python
age = 25
print(18 <= age < 30)
temperature = 41
print(0 < temperature < 35)
```

```text
True
False
```

This is clearer than writing the two comparisons separately, and it is a Python favourite.

## Logical operators: and, or, not

To combine conditions, use the words `and`, `or` and `not`.

- `and` is `True` only if **both** sides are `True`.
- `or` is `True` if **at least one** side is `True`.
- `not` flips `True` to `False` and `False` to `True`.

```python
has_ticket = True
has_id = False
print(has_ticket and has_id)
print(has_ticket or has_id)
print(not has_id)
```

```text
False
True
True
```

Here is the complete picture for `and` and `or`, called a **truth table**:

```python
for a in [True, False]:
    for b in [True, False]:
        print(a, b, "| and:", a and b, "| or:", a or b)
```

```text
True True | and: True | or: True
True False | and: False | or: True
False True | and: False | or: True
False False | and: False | or: False
```

## Real conditions

Combining comparisons lets you express real rules. A shop gives free delivery to members, or to anyone spending at least 50:

```python
total = 42
is_member = True
free_delivery = is_member or total >= 50
print("Free delivery:", free_delivery)
```

```text
Free delivery: True
```

A student passes a course if they score at least 50 **and** submit the project:

```python
score = 64
submitted = False
passed = score >= 50 and submitted
print("Passed:", passed)
```

```text
Passed: False
```

## Order of evaluation

`not` is applied first, then `and`, then `or`. That means `a or b and c` is read as `a or (b and c)`. When you mix `and` with `or`, add brackets so nobody has to remember the rule:

```python
is_admin = False
is_owner = True
is_locked = True
can_edit = is_admin or (is_owner and not is_locked)
print(can_edit)
```

```text
False
```

## Short-circuit evaluation

Python stops evaluating as soon as it knows the answer. With `and`, if the left side is `False` the right side is never run; with `or`, if the left side is `True` the right side is skipped. This lets you guard against errors:

```python
items = []
# The length check runs first, so items[0] is never touched when the list is empty.
if len(items) > 0 and items[0] == "apple":
    print("Starts with apple")
else:
    print("Empty or not apple")
```

```text
Empty or not apple
```

## and and or return values, not just True and False

Strictly, `and` and `or` return **one of their operands**. `or` returns the first truthy value (or the last value if none is truthy). This gives a neat way to supply a default:

```python
nickname = ""
display_name = nickname or "Guest"
print(display_name)
```

```text
Guest
```

Because the empty string is falsy, `or` moves on and returns `"Guest"`. Be careful: `0` is falsy too, so `count or 10` would replace a real count of 0 with 10.

## Membership and identity

Two more operators produce booleans. `in` checks whether a value is inside a collection or a string. `is` checks whether two names refer to the very same object; use it with `None`:

```python
roles = ["learner", "mentor"]
print("mentor" in roles)
print("admin" not in roles)

result = None
print(result is None)
```

```text
True
True
True
```

The operators page that comes next explains `in` and `is` in more detail.

## Booleans are numbers too

`True` behaves like `1` and `False` like `0` in calculations. Summing a list of booleans counts the `True` values:

```python
answers_correct = [True, False, True, True, False]
print(sum(answers_correct), "out of", len(answers_correct))
```

```text
3 out of 5
```

## Common mistakes

- **Using `=` instead of `==`** in a comparison. Python reports a `SyntaxError` inside an `if`.
- **Writing `true` or `false`** in lower case: they are not defined. Use `True` and `False`.
- **Writing `x == 1 or 2`.** This does not mean "x is 1 or 2"; `2` is always truthy, so it is always `True`. Write `x == 1 or x == 2`, or better `x in (1, 2)`.
- **Mixing `and` and `or` without brackets**, which makes the meaning unclear.

## Summary

- Booleans are `True` and `False`; comparisons produce them.
- Comparison operators: `==`, `!=`, `<`, `>`, `<=`, `>=`; they can be chained (`0 < x < 10`).
- `and` needs both sides true, `or` needs one, `not` flips the value.
- Python short-circuits: it stops as soon as the answer is known.
- `or` returns the first truthy value, which is handy for defaults.
- `in`, `not in` and `is None` also produce booleans.
