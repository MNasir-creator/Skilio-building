---
title: Python loops
summary: Repeat code with for and while, break and continue.
chapter: Control flow
minutes: 8
quiz:
  - q: "What does `list(range(3))` give?"
    kind: single
    options: ["[1, 2, 3]", "[0, 1, 2]", "[0, 1, 2, 3]"]
    correct: [1]
    explain: "range(3) counts from 0 up to, but not including, 3."
  - q: "What does `break` do inside a loop?"
    kind: single
    options: ["Skips to the next round", "Stops the loop completely", "Restarts the loop"]
    correct: [1]
    explain: "break leaves the loop at once. continue skips to the next round."
---
## for loops

A `for` loop runs once for each item in a sequence:

```python
for city in ["Karachi", "Lahore", "Quetta"]:
    print(city)
```

## range()

`range()` produces a sequence of numbers:

```python
for i in range(3):
    print(i)         # 0 1 2

for i in range(2, 10, 3):
    print(i)         # 2 5 8
```

## while loops

A `while` loop repeats as long as its condition is `True`:

```python
count = 1
while count <= 3:
    print(count)
    count += 1       # without this, the loop never ends
```

## break and continue

```python
for n in range(10):
    if n == 5:
        break        # stop the loop
    if n % 2 == 0:
        continue     # skip even numbers
    print(n)
```

```text
1
3
```

## Looping with a counter

`enumerate()` gives you the position and the item:

```python
for i, name in enumerate(["Sara", "Omar"], start=1):
    print(i, name)
```

```text
1 Sara
2 Omar
```

## Adding up values

```python
total = 0
for price in [120, 80, 300]:
    total += price
print(total)  # 500
```
