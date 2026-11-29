---
title: Python if, elif and else
summary: Run different code depending on conditions.
chapter: Control flow
minutes: 6
quiz:
  - q: "With `marks = 65`, what does this print? `if marks >= 80: print(\"A\")` / `elif marks >= 60: print(\"B\")` / `else: print(\"C\")`"
    kind: single
    options: ["A", "B", "C", "B and C"]
    correct: [1]
    explain: "Python runs only the first block whose condition is True: 65 >= 60."
  - q: "What is the one-line form `x = \"even\" if n % 2 == 0 else \"odd\"` called?"
    kind: single
    options: ["A list comprehension", "A conditional (ternary) expression", "A lambda"]
    correct: [1]
    explain: "value_if_true if condition else value_if_false is a conditional expression."
---
`if` runs a block only when its condition is `True`.

```python
temperature = 34
if temperature > 30:
    print("It is hot today.")
```

## elif and else

```python
marks = 65

if marks >= 80:
    print("Grade A")
elif marks >= 60:
    print("Grade B")
elif marks >= 40:
    print("Grade C")
else:
    print("Fail")
```

```text
Grade B
```

Python checks the conditions **in order** and runs only the **first** matching block.

## Combining conditions

```python
age = 20
has_id = True
if age >= 18 and has_id:
    print("Entry allowed")
```

## Nested if

```python
n = 12
if n > 0:
    if n % 2 == 0:
        print("positive and even")
```

## Short if

```python
n = 7
label = "even" if n % 2 == 0 else "odd"
print(label)  # odd
```

## pass

An `if` block cannot be empty. Use `pass` as a placeholder while you write the rest:

```python
if n > 100:
    pass
```
