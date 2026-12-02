---
title: Python numbers
summary: Work with int and float - arithmetic, integer division, remainders, powers, rounding and the surprises of decimal numbers.
chapter: Basics
minutes: 12
quiz:
  - q: "What is `17 // 5`?"
    kind: single
    options: ["3.4", "3", "2", "4"]
    correct: [1]
    explain: "// is floor division: it divides and drops the fractional part, giving 3."
  - q: "What is `17 % 5`?"
    kind: single
    options: ["3", "2", "0.4", "12"]
    correct: [1]
    explain: "% gives the remainder: 17 = 3 x 5 + 2."
  - q: "What is `2 ** 3`?"
    kind: single
    options: ["6", "8", "9", "23"]
    correct: [1]
    explain: "** raises to a power: 2 x 2 x 2 = 8."
  - q: "Why does `0.1 + 0.2 == 0.3` give False?"
    kind: single
    options: ["Python has a bug", "Floats are stored in binary and cannot hold 0.1 exactly", "You must use int", "== cannot compare floats"]
    correct: [1]
    explain: "Most decimal fractions cannot be stored exactly in binary, so tiny rounding errors appear."
  - q: "What does `round(2.675, 2)` show, and why might it surprise you?"
    kind: single
    options: ["2.68, as expected", "2.67, because 2.675 is stored as slightly less than 2.675"]
    correct: [1]
    explain: "The float closest to 2.675 is a tiny bit smaller, so it rounds down to 2.67."
---
Numbers are at the heart of most programs: prices, scores, measurements, counts and percentages. Python makes numbers easy, but there are a few rules worth knowing so your results are always what you expect. This page covers the two main number types, all the arithmetic operators, rounding, useful built-in functions, and the famous surprise of decimal numbers.

## int and float

Python has two everyday number types:

- `int`: whole numbers such as `0`, `42` and `-15`. They can be as large as you like.
- `float`: numbers with a decimal point, such as `3.14`, `0.5` and `-2.0`.

```python
lessons = 50
price = 9.99
temperature = -4
print(type(lessons), type(price), type(temperature))
```

```text
<class 'int'> <class 'float'> <class 'int'>
```

Python picks the type from how you write the number: a decimal point makes it a float. When you mix an int and a float in a calculation, the result is a float:

```python
print(3 + 2.0)
print(10 * 0.5)
```

```text
5.0
5.0
```

## Arithmetic operators

| Operator | Meaning | Example | Result |
|---|---|---|---|
| `+` | add | `7 + 3` | `10` |
| `-` | subtract | `7 - 3` | `4` |
| `*` | multiply | `7 * 3` | `21` |
| `/` | divide | `7 / 2` | `3.5` |
| `//` | floor division | `7 // 2` | `3` |
| `%` | remainder (modulo) | `7 % 2` | `1` |
| `**` | power | `7 ** 2` | `49` |

```python
print(7 + 3, 7 - 3, 7 * 3)
print(7 / 2)
print(7 // 2)
print(7 % 2)
print(7 ** 2)
```

```text
10 4 21
3.5
3
1
49
```

## Division in detail

`/` is **true division**: it always returns a float, even if the answer is whole. `//` is **floor division**: it divides and rounds **down** to the nearest whole number. `%` gives the **remainder** left over.

Floor division and remainder are perfect partners. Here they turn a number of minutes into hours and minutes:

```python
total_minutes = 137
hours = total_minutes // 60
minutes = total_minutes % 60
print(f"{hours} h {minutes} min")
```

```text
2 h 17 min
```

The remainder is also the standard way to check whether a number is even (remainder 0 when divided by 2) or a multiple of something:

```python
for n in [10, 15, 22, 7]:
    print(n, "even" if n % 2 == 0 else "odd")
```

```text
10 even
15 odd
22 even
7 odd
```

With negative numbers, `//` still rounds **down** (towards minus infinity), which can surprise you: `-7 // 2` is `-4`, not `-3`.

```python
print(-7 // 2)
print(-7 % 2)
```

```text
-4
1
```

## Order of operations

Python follows the usual maths rules: powers first, then multiplication and division, then addition and subtraction. Brackets come first of all and make your intention clear:

```python
print(2 + 3 * 4)
print((2 + 3) * 4)
print(2 ** 3 * 2)
print(100 - 10 / 2)
```

```text
14
20
16
95.0
```

When a calculation has more than two operations, add brackets even if they are not strictly needed. Readers will thank you.

## Useful built-in functions

```python
print(abs(-12))              # distance from zero
print(max(4, 9, 2))          # largest
print(min(4, 9, 2))          # smallest
print(sum([10, 20, 30]))     # total of a list
print(pow(2, 10))            # same as 2 ** 10
print(divmod(137, 60))       # (floor division, remainder) together
```

```text
12
9
2
60
1024
(2, 17)
```

## Rounding

`round(number, digits)` rounds to a number of decimal places. Without `digits` it returns a whole number:

```python
print(round(3.14159, 2))
print(round(3.7))
print(round(1234.5678, -2))
```

```text
3.14
4
1200.0
```

A negative number of digits rounds to tens, hundreds and so on.

Python rounds exact halves to the nearest **even** number ("banker's rounding"), which avoids bias when you round many values:

```python
print(round(0.5), round(1.5), round(2.5), round(3.5))
```

```text
0 2 2 4
```

## The surprise of decimal numbers

Computers store floats in binary (base 2). Just as 1/3 cannot be written exactly in decimal (0.3333...), most decimal fractions such as 0.1 cannot be stored exactly in binary. The result is tiny rounding errors:

```python
print(0.1 + 0.2)
print(0.1 + 0.2 == 0.3)
```

```text
0.30000000000000004
False
```

This is not a Python bug; every language that uses standard floats does the same. Two practical rules:

1. **Format** floats when you show them: `f"{value:.2f}"`.
2. **Compare** floats with a tolerance, using `math.isclose`:

```python
import math

print(math.isclose(0.1 + 0.2, 0.3))
```

```text
True
```

For money, where every cent must be exact, professionals often store amounts as whole cents in an `int`, or use the `decimal` module:

```python
from decimal import Decimal

print(Decimal("0.10") + Decimal("0.20"))
```

```text
0.30
```

## Big numbers and scientific notation

Ints never overflow in Python, so you can calculate very large values exactly. Floats can be written in scientific notation with `e`:

```python
print(2 ** 64)
light_speed = 3e8        # 3 x 10 to the power 8
electron = 9.1e-31
print(light_speed)
print(electron)
```

```text
18446744073709551616
300000000.0
9.1e-31
```

## Converting between int and float

`int()` turns a float into an int by **cutting off** the decimal part (towards zero); it does not round. `float()` turns an int into a float:

```python
print(int(7.9))
print(int(-7.9))
print(float(7))
```

```text
7
-7
7.0
```

## A worked example

Splitting a restaurant bill between friends, with a tip, rounded to two decimal places:

```python
bill = 86.40
tip_percent = 10
people = 3

total = bill * (1 + tip_percent / 100)
each = total / people
print(f"Total with tip: {total:.2f}")
print(f"Each person pays: {each:.2f}")
```

```text
Total with tip: 95.04
Each person pays: 31.68
```

## Common mistakes

- **Expecting `/` to give an int.** Use `//` when you want a whole-number result.
- **Using `^` for powers.** In Python `^` is a bitwise operator; powers use `**`.
- **Comparing floats with `==`.** Use `math.isclose()` or compare rounded values.
- **Thinking `int()` rounds.** `int(2.9)` is `2`; use `round()` to round.

## Summary

- `int` is for whole numbers, `float` for decimals; mixing them gives a float.
- Operators: `+ - * / // % **`. `/` always returns a float; `//` rounds down; `%` is the remainder.
- Brackets control the order of operations.
- `abs`, `max`, `min`, `sum`, `pow`, `divmod` and `round` are built in.
- Floats have tiny rounding errors: format them for display and compare with `math.isclose`.
