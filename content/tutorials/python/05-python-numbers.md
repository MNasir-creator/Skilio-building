---
title: Python numbers and casting
summary: int, float, arithmetic operators and converting between types.
chapter: Basics
minutes: 7
quiz:
  - q: "What is `7 // 2`?"
    kind: single
    options: ["3.5", "3", "4", "1"]
    correct: [1]
    explain: "// is floor division: it divides and rounds down to a whole number."
  - q: "What is `7 % 2`?"
    kind: single
    options: ["1", "3", "3.5", "0"]
    correct: [0]
    explain: "% gives the remainder after division. 7 = 2 × 3 + 1."
  - q: "What does `int(\"42\") + 1` give?"
    kind: single
    options: ["\"421\"", "43", "An error"]
    correct: [1]
    explain: "int() turns the string \"42\" into the number 42."
---
Python has three number types: `int` (whole numbers), `float` (numbers with a decimal point) and `complex`.

```python
a = 10      # int
b = 2.5     # float
c = -3      # int
print(type(a), type(b))
```

## Arithmetic operators

| Operator | Name           | Example   | Result |
|----------|----------------|-----------|--------|
| `+`      | Addition       | `7 + 2`   | `9`    |
| `-`      | Subtraction    | `7 - 2`   | `5`    |
| `*`      | Multiplication | `7 * 2`   | `14`   |
| `/`      | Division       | `7 / 2`   | `3.5`  |
| `//`     | Floor division | `7 // 2`  | `3`    |
| `%`      | Remainder      | `7 % 2`   | `1`    |
| `**`     | Power          | `7 ** 2`  | `49`   |

Note that `/` **always** returns a float, even for `8 / 2` (which is `4.0`).

## Casting

**Casting** means converting a value to another type:

```python
x = int(2.8)     # 2   (cuts off the decimal part)
y = float("3")   # 3.0
z = str(3.5)     # "3.5"
print(x, y, z)
```

Input from users always arrives as text, so you often cast it:

```python
age_text = "21"
age = int(age_text)
print(age + 1)  # 22
```

## Rounding

```python
print(round(3.14159, 2))  # 3.14
print(abs(-7))            # 7
```
