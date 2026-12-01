---
title: Python string formatting (f-strings)
summary: Build clear messages and reports with f-strings - expressions, number formats, alignment, dates and multi-line output.
chapter: Strings
minutes: 12
quiz:
  - q: "With `name = \"Ali\"`, what does `f\"Hi {name}!\"` give?"
    kind: single
    options: ["\"Hi {name}!\"", "\"Hi Ali!\"", "\"Hi name!\""]
    correct: [1]
    explain: "In an f-string, {name} is replaced by the value of name."
  - q: "What does `f\"{1234567.891:,.2f}\"` give?"
    kind: single
    options: ["\"1234567.89\"", "\"1,234,567.89\"", "\"1.234.567,89\"", "\"1,234,567.891\""]
    correct: [1]
    explain: ", adds thousands separators and .2f keeps two decimal places."
  - q: "What does `f\"{'ok':>5}\"` give?"
    kind: single
    options: ["\"ok   \"", "\"   ok\"", "\" ok  \"", "\"ok\""]
    correct: [1]
    explain: "> aligns to the right inside a width of 5 characters."
  - q: "How do you show a literal curly brace in an f-string?"
    kind: single
    options: ["\\{", "{{", "'{'", "It is not possible"]
    correct: [1]
    explain: "Double the brace: f\"{{\" shows {."
  - q: "What does `f\"{0.25:.0%}\"` give?"
    kind: single
    options: ["\"0.25%\"", "\"25%\"", "\"0%\"", "\"25.0%\""]
    correct: [1]
    explain: "% multiplies by 100 and adds a percent sign; .0 means no decimals."
---
Most programs end by **telling someone something**: a total, a summary, a message or a report. **F-strings** (formatted string literals) are Python's modern, readable way to put values inside text. You met them briefly on the output page; here you will learn everything you need for everyday work, from simple messages to neatly aligned tables. Once you are used to f-strings you will rarely join strings with `+` again.

## The basics

Put an `f` (or `F`) right before the opening quote. Inside the string, write any expression in curly braces `{ }`. Python works it out and inserts the result as text:

```python
name = "Fatima"
lessons = 12
print(f"{name} has finished {lessons} lessons.")
```

```text
Fatima has finished 12 lessons.
```

There is no need to call `str()`: f-strings convert values for you.

## Expressions inside the braces

The braces can hold calculations, function calls, method calls and indexing:

```python
price = 40
qty = 3
items = ["pen", "book", "bag"]
print(f"Total: {price * qty}")
print(f"Items: {len(items)}, first: {items[0].upper()}")
print(f"Is it expensive? {price * qty > 100}")
```

```text
Total: 120
Items: 3, first: PEN
Is it expensive? True
```

Keep the expressions short. If a calculation is long, do it in a variable first and put the variable in the f-string; the code stays easier to read.

## Quotes inside f-strings

If you need a string inside the braces, use a different kind of quote from the one around the f-string:

```python
person = {"name": "Omar", "city": "Multan"}
print(f"{person['name']} lives in {person['city']}.")
```

```text
Omar lives in Multan.
```

## Format specifications

After the expression, add a colon and a **format specification** to control how the value looks. The general shape is `{value:[fill][align][width][,][.precision][type]}`. You never need all the parts at once. The most useful ones are below.

### Decimal places

`.2f` means "fixed-point with 2 decimal places". It rounds the value for display:

```python
pi = 3.14159265
print(f"{pi:.2f}")
print(f"{pi:.4f}")
print(f"{2/3:.3f}")
print(f"{7:.2f}")
```

```text
3.14
3.1416
0.667
7.00
```

### Thousands separators

A comma adds separators; combine it with decimal places for money:

```python
revenue = 1234567.891
print(f"{revenue:,}")
print(f"{revenue:,.2f}")
print(f"{revenue:_.0f}")
```

```text
1,234,567.891
1,234,567.89
1_234_568
```

### Percentages

The `%` type multiplies by 100 and adds a percent sign:

```python
passed = 37
total = 45
rate = passed / total
print(f"Pass rate: {rate:.1%}")
print(f"Growth: {0.25:.0%}")
```

```text
Pass rate: 82.2%
Growth: 25%
```

### Signs and scientific notation

```python
change = 4.2
print(f"{change:+.1f}")
print(f"{-change:+.1f}")
print(f"{123456789:.2e}")
```

```text
+4.2
-4.2
1.23e+08
```

`+` always shows the sign, which is handy for gains and losses.

## Width and alignment

A number sets the minimum **width**. `<` aligns left, `>` right and `^` centre. A character before the alignment sign is used to fill the space:

```python
print(f"[{'left':<10}]")
print(f"[{'right':>10}]")
print(f"[{'mid':^10}]")
print(f"[{'mid':*^10}]")
print(f"[{42:05}]")
```

```text
[left      ]
[     right]
[   mid    ]
[***mid****]
[00042]
```

Widths make tables line up. Here is a small report:

```python
rows = [("Python", 50, 0.62), ("Pandas", 30, 0.41), ("C++", 50, 0.08)]
print(f"{'Course':<8}{'Pages':>6}{'Done':>7}")
for course, pages, done in rows:
    print(f"{course:<8}{pages:>6}{done:>7.0%}")
```

```text
Course   Pages   Done
Python      50    62%
Pandas      30    41%
C++         50     8%
```

## Formatting dates

Dates have their own format codes, used after the colon:

```python
from datetime import date

start = date(2026, 12, 1)
print(f"{start}")
print(f"{start:%d/%m/%Y}")
print(f"{start:%A %d %B %Y}")
```

```text
2026-12-01
01/12/2026
Tuesday 01 December 2026
```

You will learn more about dates on the datetime page.

## Debugging with =

Adding `=` after an expression prints the expression itself followed by its value. It is a fast way to inspect variables:

```python
total = 120
count = 7
print(f"{total=}, {count=}, {total / count=:.2f}")
```

```text
total=120, count=7, total / count=17.14
```

## Literal braces

To show a real `{` or `}`, double it:

```python
key = "name"
print(f"{{ {key} }}")
```

```text
{ name }
```

## Multi-line f-strings

Triple-quoted f-strings are useful for longer messages:

```python
learner = "Hamza"
course = "Python"
pages = 50
message = f"""Hello {learner},

You have enrolled in {course}.
The course has {pages} pages. Good luck!"""
print(message)
```

```text
Hello Hamza,

You have enrolled in Python.
The course has 50 pages. Good luck!
```

## Other ways you may see

Older code uses the `format()` method or the `%` operator. They do the same job; f-strings are simply easier to read. It is worth recognising them:

```python
name = "Sana"
score = 91.456
print("{} scored {:.1f}".format(name, score))
print("%s scored %.1f" % (name, score))
print(f"{name} scored {score:.1f}")
```

```text
Sana scored 91.5
Sana scored 91.5
Sana scored 91.5
```

Use f-strings in new code.

## Common mistakes

- **Forgetting the `f`.** Without it, `"{name}"` is printed literally with the braces.
- **Using the same quotes inside and outside.** Switch to the other kind of quote inside the braces.
- **Formatting text as a number.** `f"{'5':.2f}"` is an error; convert with `float()` first.
- **Rounding the data instead of the display.** `:.2f` only changes how the value looks; the variable keeps its full value.

## Summary

- `f"...{expression}..."` inserts values into text and converts them automatically.
- After a colon, format specifications control the look: `.2f`, `,`, `.1%`, `+`, `e`.
- Width and alignment (`<`, `>`, `^`, fill characters) build tidy tables.
- Dates accept codes such as `%d/%m/%Y`.
- `{value=}` prints the expression and its value for debugging; `{{` and `}}` give literal braces.
