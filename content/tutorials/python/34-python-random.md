---
title: Python random numbers
summary: Generate random numbers, pick and shuffle items, draw samples, make results repeatable with seeds, and know when to use secrets.
chapter: Modules
minutes: 9
quiz:
  - q: "Which call can return 6 when used as a dice roll?"
    kind: single
    options: ["random.randint(1, 6)", "random.randrange(1, 6)", "Both"]
    correct: [0]
    explain: "randint includes both ends; randrange stops before its end value, like range."
  - q: "What does `random.choice([\"a\", \"b\", \"c\"])` return?"
    kind: single
    options: ["A list", "One randomly chosen item", "All items in a random order"]
    correct: [1]
    explain: "choice picks a single item."
  - q: "What does `random.shuffle(cards)` return?"
    kind: single
    options: ["The shuffled list", "None (it shuffles the list in place)", "A new list"]
    correct: [1]
    explain: "shuffle changes the list itself and returns None."
  - q: "Why would you call `random.seed(42)`?"
    kind: single
    options: ["To make results more random", "To get the same 'random' results every time you run the program", "To speed things up"]
    correct: [1]
    explain: "A fixed seed makes the sequence repeatable, which is useful for testing."
  - q: "Which module should you use to generate a password reset token?"
    kind: single
    options: ["random", "secrets", "math"]
    correct: [1]
    explain: "secrets is designed for security; random is predictable."
---
Randomness is surprisingly useful in programs: shuffling quiz questions, picking a winner, simulating dice or customers arriving at a shop, splitting data into training and test sets, or creating sample data to test your code. Python's **random** module covers all of these. This page shows the functions you will use most, how to make "random" results repeatable for testing, and why security-sensitive values need the separate **secrets** module.

The examples call `random.seed()` first. That fixes the starting point of the random sequence, so the output is the same every time and can be shown on this page. Remove the `seed` line in Try it yourself and you will get different results on each run.

## Random numbers

```python
import random

random.seed(1)
print(random.random())          # a float from 0.0 up to (not including) 1.0
print(random.uniform(10, 20))   # a float between 10 and 20
print(random.randint(1, 6))     # a whole number from 1 to 6, inclusive
print(random.randrange(0, 100, 10))   # like range: 0, 10, ..., 90
```

```text
0.13436424411240122
18.47433736937233
1
40
```

Remember the difference: `randint(a, b)` **includes** `b`, while `randrange(a, b)` stops **before** `b`, like `range`.

## Rolling dice

A quick simulation: roll two dice 1000 times and count how often each total appears.

```python
import random
from collections import Counter

random.seed(7)
totals = Counter(random.randint(1, 6) + random.randint(1, 6) for _ in range(1000))
for total in range(2, 13):
    print(f"{total:>2} {'#' * (totals[total] // 10)}")
```

```text
 2 ####
 3 #####
 4 #########
 5 ###########
 6 #############
 7 #################
 8 #############
 9 ##########
10 #######
11 ####
12 ##
```

Seven is the most common total, because there are more ways to make it. Simulations like this let you explore probability without any maths.

## Picking items

`choice` picks one item; `choices` picks several **with** replacement (the same item can come up again); `sample` picks several **without** replacement:

```python
import random

random.seed(3)
students = ["Amina", "Bilal", "Chen", "Dara", "Eman"]
print(random.choice(students))
print(random.choices(students, k=3))
print(random.sample(students, k=3))
```

```text
Bilal
['Chen', 'Amina', 'Eman']
['Dara', 'Amina', 'Chen']
```

Use `sample` to pick distinct winners or a random group; use `choices` to simulate repeated independent events.

### Weighted choices

`choices` can make some items more likely than others with `weights`:

```python
import random
from collections import Counter

random.seed(5)
outcomes = random.choices(["win", "draw", "lose"], weights=[5, 3, 2], k=1000)
print(Counter(outcomes))
```

```text
Counter({'win': 521, 'draw': 291, 'lose': 188})
```

The counts come out close to the 50% / 30% / 20% weights, as you would expect.

## Shuffling

`shuffle` puts a list in a random order, **in place**:

```python
import random

random.seed(11)
questions = ["Q1", "Q2", "Q3", "Q4", "Q5"]
random.shuffle(questions)
print(questions)
```

```text
['Q3', 'Q1', 'Q2', 'Q5', 'Q4']
```

Like `list.sort()`, `shuffle` returns `None`. To keep the original order and get a shuffled copy, use `random.sample(questions, k=len(questions))`.

## Splitting data at random

A common data-science task is splitting records into a training set and a test set:

```python
import random

random.seed(42)
records = list(range(1, 11))
random.shuffle(records)
cut = int(len(records) * 0.8)
train, test = records[:cut], records[cut:]
print("train:", train)
print("test:", test)
```

```text
train: [8, 4, 3, 9, 6, 7, 10, 5]
test: [1, 2]
```

## Repeatable results with seed

Computers do not produce truly random numbers; they use a formula that produces a sequence that **looks** random, called **pseudo-random**. The seed is the starting point of that sequence. The same seed always gives the same sequence:

```python
import random

random.seed(2026)
first = [random.randint(1, 100) for _ in range(3)]
random.seed(2026)
second = [random.randint(1, 100) for _ in range(3)]
print(first, second, first == second)
```

```text
[16, 41, 65] [16, 41, 65] True
```

Seeds make experiments and tests reproducible: a bug that appears with seed 2026 will appear again every time you use that seed. Without a seed, Python picks a starting point from the system, so each run differs.

## Random numbers from a distribution

For simulations, you sometimes want values that cluster around an average, like heights or test scores. `gauss` draws from a normal (bell-curve) distribution:

```python
import random
import statistics as st

random.seed(10)
heights = [random.gauss(170, 8) for _ in range(1000)]
print(round(st.mean(heights), 1), round(st.stdev(heights), 1))
```

```text
169.4 7.9
```

The average and spread come out very close to the 170 and 8 that were asked for.

## Security: use secrets, not random

Because `random` is predictable once someone knows its state, it must **never** be used for passwords, login codes or tokens. The `secrets` module uses the operating system's secure source of randomness:

```python
import secrets

token = secrets.token_urlsafe(16)
code = secrets.randbelow(1_000_000)
print(len(token) > 16, 0 <= code < 1_000_000)
```

```text
True True
```

(The values themselves change every time, which is the point, so only their properties are printed here.)

## Common mistakes

- **Mixing up `randint` and `randrange`** at the upper end.
- **Writing `cards = random.shuffle(cards)`**, which sets `cards` to `None`.
- **Using `random` for anything secret.** Use `secrets`.
- **Seeding inside a loop**, which makes every round produce the same "random" value. Seed once at the start, if at all.

## Summary

- `random.random`, `uniform`, `randint` and `randrange` produce random numbers.
- `choice` picks one item; `choices` picks with replacement (optionally weighted); `sample` picks without replacement.
- `shuffle` reorders a list in place and returns `None`.
- `random.seed(n)` makes results repeatable for testing and experiments.
- `gauss` draws bell-curve values for simulations.
- For security-sensitive values, use the `secrets` module.
