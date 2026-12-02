---
title: Python while loops
summary: Repeat code while a condition stays true - counters, running until a goal is reached, and avoiding infinite loops.
chapter: Control flow
minutes: 10
quiz:
  - q: "When does a while loop stop?"
    kind: single
    options: ["After 10 rounds", "When its condition becomes false (or break runs)", "When the list ends"]
    correct: [1]
    explain: "A while loop checks its condition before every round and stops as soon as it is false."
  - q: "What is wrong with `n = 0` then `while n < 5: print(n)`?"
    kind: single
    options: ["Nothing", "n never changes, so the loop runs forever", "while needs a list"]
    correct: [1]
    explain: "The condition stays true forever because n is never increased."
  - q: "How many times does `while False:` run its block?"
    kind: single
    options: ["0", "1", "Forever"]
    correct: [0]
    explain: "The condition is checked first; it is false, so the block never runs."
  - q: "When should you choose while instead of for?"
    kind: single
    options: ["When you loop over a list", "When you do not know in advance how many rounds you need", "Never"]
    correct: [1]
    explain: "for is for going through a known collection; while is for 'keep going until something happens'."
  - q: "What does `while True:` need so that it can end?"
    kind: single
    options: ["Nothing", "A break statement inside it", "An else block"]
    correct: [1]
    explain: "while True never becomes false on its own, so the loop must end with break (or return)."
---
A `for` loop goes through a collection that you already have. Sometimes you do not know in advance how many rounds you need: keep asking until the answer is valid, keep saving until you reach a goal, keep halving a number until it is small. For these "keep going **while** something is true" situations, Python has the `while` loop. It is simpler than `for` but needs a little more care, because you are responsible for making sure it eventually stops.

## The basic while loop

A `while` loop checks a condition; if it is true, it runs the block, then checks again. It stops as soon as the condition is false:

```python
count = 1
while count <= 5:
    print("Count:", count)
    count += 1
print("Finished")
```

```text
Count: 1
Count: 2
Count: 3
Count: 4
Count: 5
Finished
```

Three things make this work:

1. The variable `count` is set **before** the loop.
2. The condition `count <= 5` is checked before **every** round.
3. The block **changes** `count`, so the condition eventually becomes false.

Forget the third step and the loop never ends.

## Running until a goal is reached

`while` is natural when you stop because a value reaches a target, not after a fixed number of rounds. How many months until savings reach a goal?

```python
savings = 0
monthly = 15000
goal = 100000
months = 0
while savings < goal:
    savings += monthly
    months += 1
print(f"Goal reached after {months} months with {savings:,} saved.")
```

```text
Goal reached after 7 months with 105,000 saved.
```

With interest, the calculation becomes impossible to do by hand but trivial with a loop:

```python
balance = 1000.0
rate = 0.08          # 8% a year
years = 0
while balance < 2000:
    balance *= 1 + rate
    years += 1
print(f"Your money doubles in {years} years ({balance:.2f}).")
```

```text
Your money doubles in 10 years (2158.92).
```

## Processing until something runs out

A `while` loop can keep taking items from a list until it is empty. Here a queue of tasks is worked through in order:

```python
tasks = ["read page", "take quiz", "solve problem"]
while tasks:
    current = tasks.pop(0)
    print("Doing:", current)
print("Queue empty")
```

```text
Doing: read page
Doing: take quiz
Doing: solve problem
Queue empty
```

`while tasks:` uses truthiness: the loop continues while the list is not empty.

## Number puzzles

Some calculations naturally repeat until a condition holds. Counting the digits of a number by dividing by 10:

```python
n = 2026
digits = 0
while n > 0:
    n //= 10
    digits += 1
print("Digits:", digits)
```

```text
Digits: 4
```

The famous Collatz sequence: halve even numbers, and turn odd numbers into `3n + 1`, until you reach 1:

```python
n = 6
steps = [n]
while n != 1:
    n = n // 2 if n % 2 == 0 else 3 * n + 1
    steps.append(n)
print(steps)
```

```text
[6, 3, 10, 5, 16, 8, 4, 2, 1]
```

## Infinite loops

If the condition never becomes false, the loop runs forever and the program freezes. This is the most common `while` bug:

```python-error
n = 0
while n < 5:
    print(n)      # n never changes!
# prints 0 forever
```

If this happens in a terminal, press **Ctrl+C** to stop the program. In the Try it yourself box, press **Stop**; the browser also stops code that runs for more than a few seconds. When you write a `while` loop, always ask: "what changes inside the loop that will make the condition false?"

## while True with break

Sometimes it is clearer to write a loop that runs "forever" and **break** out of it when you are done. `break` stops the loop immediately:

```python
attempts = ["12ab", "", "42"]   # pretend these were typed by a user
while True:
    answer = attempts.pop(0)
    if answer.isdigit():
        print("Thanks, you entered", answer)
        break
    print(f"{answer!r} is not a whole number, try again")
```

```text
'12ab' is not a whole number, try again
'' is not a whole number, try again
Thanks, you entered 42
```

This is the standard shape for "keep asking until the input is valid". In a real program the answers would come from `input()`; here a list stands in, so the example can run on its own. (`!r` in an f-string shows the value with quotes, like `repr()`.)

## A safety limit

When a loop depends on something outside your control, add a limit so it cannot run forever:

```python
value = 1000.0
rounds = 0
MAX_ROUNDS = 100
while value > 1 and rounds < MAX_ROUNDS:
    value /= 3
    rounds += 1
print(rounds, round(value, 4))
```

```text
7 0.4572
```

## while ... else

Like `for`, a `while` loop can have an `else` block that runs when the loop ends normally (the condition became false), but not when it ends with `break`:

```python
numbers = [7, 11, 13, 17]
i = 0
while i < len(numbers):
    if numbers[i] % 2 == 0:
        print("Found an even number")
        break
    i += 1
else:
    print("All numbers are odd")
```

```text
All numbers are odd
```

## for or while?

- Use **for** when you are going through items you already have, or a known number of times (`range`).
- Use **while** when you repeat **until** something happens and you do not know how many rounds that takes.

If you find yourself writing `i = 0` and `while i < len(items)` with `i += 1`, a `for` loop is almost always simpler.

## Common mistakes

- **Not updating the loop variable**, which creates an infinite loop.
- **Updating the wrong variable** or updating it in only one branch of an `if`.
- **Off-by-one conditions**: `<` versus `<=` decides whether the last value is included.
- **Using while to walk through a list by index** when a `for` loop would be clearer and safer.

## Summary

- `while condition:` repeats a block as long as the condition is true.
- Set up variables before the loop and change them inside it so the loop can end.
- `while items:` loops until a list is empty; `while True:` with `break` loops until you decide to stop.
- Press Ctrl+C to stop a runaway program; add a maximum number of rounds when in doubt.
- Prefer `for` for known collections and `while` for "until something happens".
