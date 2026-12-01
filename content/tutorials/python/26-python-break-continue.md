---
title: Python break, continue and loop patterns
summary: Stop a loop early with break, skip an item with continue, and use the classic search, filter and validation patterns.
chapter: Control flow
minutes: 10
quiz:
  - q: "What does `break` do inside a loop?"
    kind: single
    options: ["Skips the rest of this round and continues", "Stops the loop completely", "Pauses the program"]
    correct: [1]
    explain: "break exits the loop immediately; the program continues after the loop."
  - q: "What does `continue` do?"
    kind: single
    options: ["Stops the loop", "Skips the rest of this round and moves to the next item", "Restarts the loop from the first item"]
    correct: [1]
    explain: "continue jumps straight to the next round of the loop."
  - q: "What does this print? `for n in range(5): if n == 3: break; print(n)` (on separate lines)"
    kind: single
    options: ["0 1 2", "0 1 2 3", "0 1 2 4", "3"]
    correct: [0]
    explain: "The loop stops when n is 3, before printing it."
  - q: "In nested loops, which loop does `break` stop?"
    kind: single
    options: ["All loops", "Only the innermost loop it is in", "Only the outer loop"]
    correct: [1]
    explain: "break only exits the loop that directly contains it."
  - q: "When does the `else` block of a for loop run?"
    kind: single
    options: ["When the loop is empty only", "When the loop finished without break", "Always"]
    correct: [1]
    explain: "for ... else runs the else block only if no break happened."
---
Sometimes you do not want every round of a loop to run in full. When you have found what you were looking for, there is no point checking the rest: you want to **stop**. When an item is invalid, you want to **skip** it and carry on. Python has two small keywords for this: `break` and `continue`. This page explains both and then shows the loop patterns that experienced programmers reach for again and again.

## break: stop the loop

`break` ends the loop immediately. The program continues with the first line after the loop:

```python
for n in range(1, 10):
    if n == 5:
        break
    print(n)
print("Loop ended")
```

```text
1
2
3
4
Loop ended
```

`break` is ideal for **searching**: once you find a match, stop looking.

```python
users = ["amina", "bilal", "chen", "dara"]
target = "chen"
for position, name in enumerate(users):
    if name == target:
        print(f"Found {target} at position {position}")
        break
```

```text
Found chen at position 2
```

In a list of millions of users, stopping early can save a lot of work.

## continue: skip to the next item

`continue` skips the **rest of the current round** and jumps to the next item. The loop itself keeps going:

```python
for n in range(1, 8):
    if n % 2 == 0:
        continue
    print(n)
```

```text
1
3
5
7
```

`continue` is useful for ignoring invalid or irrelevant data without wrapping the rest of the loop in a big `if`:

```python
rows = ["12", "", "  ", "7", "abc", "30"]
total = 0
for raw in rows:
    raw = raw.strip()
    if not raw:
        continue                 # skip empty lines
    if not raw.isdigit():
        print("Skipping bad value:", raw)
        continue
    total += int(raw)
print("Total:", total)
```

```text
Skipping bad value: abc
Total: 49
```

Each "skip" rule is a short check at the top of the loop, which keeps the main logic flat and readable. This style is often called **guard clauses**.

## break and continue in while loops

Both keywords work the same way in `while` loops:

```python
balance = 100
spending = [20, 35, 15, 50, 10]
i = 0
while i < len(spending):
    amount = spending[i]
    i += 1
    if amount > balance:
        print("Not enough money for", amount)
        break
    balance -= amount
    print("Spent", amount, "left", balance)
```

```text
Spent 20 left 80
Spent 35 left 45
Spent 15 left 30
Not enough money for 50
```

Notice that `i += 1` comes **before** any `continue` or `break` that might follow; with `while` loops, forgetting to update the counter before `continue` creates an infinite loop.

## break only leaves one loop

In nested loops, `break` exits only the **innermost** loop that contains it:

```python
for row in range(1, 4):
    for col in range(1, 4):
        if col == 2:
            break
        print(row, col)
```

```text
1 1
2 1
3 1
```

The outer loop kept running; only the inner loop was cut short each time. To stop **everything**, the cleanest way is to put the loops inside a function and `return` (shown on the functions page), or to use a flag variable:

```python
grid = [[1, 2], [3, 99], [5, 6]]
found = False
for row in grid:
    for value in row:
        if value == 99:
            found = True
            break
    if found:
        break
print("Found 99:", found)
```

```text
Found 99: True
```

## for ... else: did the loop finish?

The `else` block of a loop runs only if the loop finished **without** `break`. It answers the question "did my search find nothing?" neatly:

```python
def first_negative(numbers):
    for n in numbers:
        if n < 0:
            print("First negative:", n)
            break
    else:
        print("No negative numbers")

first_negative([4, 8, -2, 5])
first_negative([1, 2, 3])
```

```text
First negative: -2
No negative numbers
```

A classic use is checking whether a number is prime:

```python
for n in range(2, 20):
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            break
    else:
        print(n, end=" ")
print()
```

```text
2 3 5 7 11 13 17 19
```

If any divisor is found, `break` skips the `else`; if none is found, the `else` prints the prime.

## Common loop patterns

Most loops you will write follow one of a handful of shapes. Recognising them helps you write loops faster and read other people's code.

**Accumulate**: build a total, count or list.

```python
total = 0
for price in [3, 5, 2]:
    total += price
print(total)
```

```text
10
```

**Filter**: keep the items that pass a test.

```python
long_words = []
for word in ["a", "data", "is", "useful"]:
    if len(word) > 2:
        long_words.append(word)
print(long_words)
```

```text
['data', 'useful']
```

**Search**: find the first match and stop (`break`, with `else` for "not found").

**Validate**: keep trying until something is valid (`while True` with `break`).

**Best so far**: track the biggest, smallest or best item.

```python
best_name, best_score = None, -1
for name, score in [("Ali", 71), ("Sara", 94), ("Omar", 88)]:
    if score > best_score:
        best_name, best_score = name, score
print(best_name, best_score)
```

```text
Sara 94
```

## Common mistakes

- **Mixing up `break` and `continue`.** `break` leaves the loop; `continue` only skips this round.
- **Expecting `break` to leave all nested loops.** It leaves one; use a function with `return` or a flag.
- **Infinite `while` loops with `continue`**, when the counter update is placed after the `continue`.
- **Using too many `break`s and `continue`s.** If a loop has several, consider splitting it or using a function.

## Summary

- `break` stops the loop immediately; `continue` skips to the next round.
- Both work in `for` and `while` loops, and affect only the innermost loop.
- `for ... else` / `while ... else` run the `else` block only when no `break` happened.
- Guard clauses with `continue` keep loops flat and readable.
- Common patterns: accumulate, filter, search, validate and best-so-far.
