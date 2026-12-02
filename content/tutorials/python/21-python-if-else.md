---
title: Python if, elif and else
summary: Make decisions in code - run blocks only when conditions are true, choose between many cases and write one-line conditions.
chapter: Control flow
minutes: 12
quiz:
  - q: "How many branches of an if / elif / else chain can run?"
    kind: single
    options: ["All the true ones", "At most one", "Exactly two"]
    correct: [1]
    explain: "Python checks the conditions in order and runs only the first one that is true (or else)."
  - q: "With `score = 75`, what does this print? `if score >= 90: print(\"A\") elif score >= 70: print(\"B\") else: print(\"C\")`"
    kind: single
    options: ["A", "B", "C", "B and C"]
    correct: [1]
    explain: "75 is not >= 90, but it is >= 70, so the elif branch runs and the rest is skipped."
  - q: "What does `\"even\" if 7 % 2 == 0 else \"odd\"` evaluate to?"
    kind: single
    options: ["\"even\"", "\"odd\"", "True"]
    correct: [1]
    explain: "7 % 2 is 1, so the condition is False and the else value is used."
  - q: "What does `if items:` check when items is a list?"
    kind: single
    options: ["That the list exists", "That the list is not empty", "That the first item is True"]
    correct: [1]
    explain: "An empty list is falsy, so if items: runs only when the list has at least one item."
  - q: "Which keyword lets you write an empty block that does nothing (for now)?"
    kind: single
    options: ["skip", "pass", "continue", "empty"]
    correct: [1]
    explain: "pass is a placeholder statement that does nothing."
---
Up to now, every program ran every line from top to bottom. Real programs need to **decide**: show a discount only to members, warn when stock is low, give a grade based on a score. The `if` statement makes that possible. It runs a block of code only when a condition is true, and with `elif` and `else` it can choose between many possibilities. Together with loops, decisions are what turn a list of instructions into a program that reacts to its data.

## The if statement

An `if` statement has a condition followed by a colon, and an indented block underneath:

```python
temperature = 36
if temperature > 35:
    print("Heat warning: stay in the shade.")
print("Forecast done.")
```

```text
Heat warning: stay in the shade.
Forecast done.
```

The indented line runs only when `temperature > 35` is `True`. The last line is not indented, so it always runs. Try changing the temperature to 25.

The condition can be any expression; Python checks whether it is truthy or falsy (see the type conversion page).

## else: the other case

`else` gives a block to run when the condition is false:

```python
age = 16
if age >= 18:
    print("You can create a hiring profile.")
else:
    print("Hiring profiles are for adults. Keep learning!")
```

```text
Hiring profiles are for adults. Keep learning!
```

Exactly one of the two blocks runs, never both and never neither.

## elif: more than two cases

`elif` (short for "else if") adds more conditions. Python checks them **in order** and runs the **first** block whose condition is true. Everything after it is skipped:

```python
score = 74
if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
elif score >= 50:
    grade = "D"
else:
    grade = "F"
print("Grade:", grade)
```

```text
Grade: C
```

Order matters. A score of 74 is also `>= 50`, but the `>= 70` check came first, so the chain stopped there. If you wrote the conditions from lowest to highest, every passing score would get a D. Always put the most specific or highest condition first.

## Combining conditions

Use `and`, `or` and `not` to build richer conditions:

```python
total = 64
is_member = False
coupon = "SAVE10"

if is_member or total >= 50:
    print("Free delivery")
if coupon == "SAVE10" and total >= 30:
    total = total * 0.9
print(f"To pay: {total:.2f}")
```

```text
Free delivery
To pay: 57.60
```

Notice these are two **separate** `if` statements, not an `if`/`elif` chain: both checks run, because both offers can apply at once. Use `elif` only when the cases exclude each other.

## Nested if statements

An `if` block can contain another `if`. Each level is indented further:

```python
logged_in = True
role = "mentor"
if logged_in:
    if role == "mentor":
        print("Show the review queue.")
    else:
        print("Show the learner dashboard.")
else:
    print("Please sign in.")
```

```text
Show the review queue.
```

Deep nesting gets hard to read. Often you can flatten it with `and`, or with an early `return` inside a function (shown on the functions page).

## Truthy and falsy conditions

You do not have to compare with `True` or check a length explicitly. Empty strings, empty lists, zero and `None` are falsy; everything else is truthy:

```python
cart = []
name = "Hina"
if cart:
    print("Items in cart:", len(cart))
else:
    print("Your cart is empty.")
if name:
    print("Hello,", name)
```

```text
Your cart is empty.
Hello, Hina
```

`if cart:` is the Pythonic way to say "if the cart is not empty". Writing `if cart == True:` would be wrong, because a non-empty list is not equal to `True`.

## Checking several values with in

When a value can match one of several options, `in` is cleaner than a chain of `or`:

```python
file_name = "report.csv"
extension = file_name.split(".")[-1]
if extension in ("csv", "xlsx", "json"):
    print("This file can be imported.")
else:
    print("Unsupported file type.")
```

```text
This file can be imported.
```

## The one-line conditional expression

For simple "this or that" values, Python has a compact form: `value_if_true if condition else value_if_false`.

```python
stock = 3
label = "Low stock" if stock < 5 else "In stock"
print(label)

n = 7
print(f"{n} is {'even' if n % 2 == 0 else 'odd'}")
```

```text
Low stock
7 is odd
```

Use it to choose a **value**. For anything with several steps, a normal `if` block is clearer.

## pass: an empty block

Python does not allow an empty block. If you want to leave one empty for now, write `pass`, which does nothing:

```python
priority = "low"
if priority == "high":
    pass  # TODO: send an alert later
else:
    print("No alert needed.")
```

```text
No alert needed.
```

## A worked example: shipping costs

```python
def shipping_cost(weight_kg, country, express=False):
    if weight_kg <= 0:
        return None
    if country == "PK":
        cost = 250 if weight_kg <= 2 else 250 + (weight_kg - 2) * 100
    else:
        cost = 1500 + weight_kg * 400
    if express:
        cost *= 1.5
    return cost

print(shipping_cost(1.5, "PK"))
print(shipping_cost(4, "PK"))
print(shipping_cost(2, "AE", express=True))
print(shipping_cost(0, "PK"))
```

```text
250
450
3450.0
None
```

Each decision is small and readable, and together they describe a complete pricing rule.

## Common mistakes

- **Forgetting the colon** after the condition, or after `else`.
- **Using `=` instead of `==`** in a condition: `if x = 5:` is a `SyntaxError`.
- **Putting conditions in the wrong order** in an `elif` chain, so a broad condition hides a specific one.
- **Writing `if x == "a" or "b":`**, which is always true. Write `if x in ("a", "b"):`.
- **Comparing with `== True`.** Just write `if is_ready:`.

## Summary

- `if condition:` runs an indented block only when the condition is truthy.
- `else:` handles every other case; `elif condition:` adds more cases.
- In an `if`/`elif`/`else` chain, only the first true branch runs, so order matters.
- Combine conditions with `and`, `or`, `not`, and test options with `in`.
- `a if condition else b` chooses between two values in one line.
- `pass` fills a block that should do nothing yet.
