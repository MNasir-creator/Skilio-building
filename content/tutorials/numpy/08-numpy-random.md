---
title: NumPy random numbers
summary: Generate repeatable random data for simulations and tests.
chapter: Computing
minutes: 6
quiz:
  - q: "Why pass a seed, as in `np.random.default_rng(42)`?"
    kind: single
    options: ["To make the numbers truly random", "To get the same random numbers every run", "To make the code faster"]
    correct: [1]
    explain: "A seed makes the sequence repeatable, which is essential for tests and reproducible analysis."
  - q: "Which call gives 5 whole numbers from 1 to 6 (like dice)?"
    kind: single
    options: ["rng.integers(1, 7, size=5)", "rng.integers(1, 6, size=5)", "rng.random(5)"]
    correct: [0]
    explain: "integers(low, high) excludes high, so use 7 to include 6."
---
NumPy's random **Generator** creates random numbers for simulations, sampling and test data.

```python
import numpy as np

rng = np.random.default_rng(seed=42)
print(rng.random(3))               # 3 floats between 0 and 1
print(rng.integers(1, 7, size=5))  # 5 dice rolls (7 is excluded)
```

## Why use a seed

With the same **seed**, you get the same numbers every time you run the program. That makes results repeatable for you and anyone checking your work.

## Distributions

```python
heights = rng.normal(loc=165, scale=8, size=1000)  # bell curve
print(round(heights.mean(), 1))                     # close to 165
```

## Choosing and shuffling

```python
names = np.array(["Ali", "Sara", "Omar", "Hina"])
print(rng.choice(names))             # one random name
print(rng.choice(names, size=2, replace=False))  # two different names
rng.shuffle(names)                   # shuffle in place
print(names)
```

## A small simulation

How often do two dice add up to 7?

```python
rolls = rng.integers(1, 7, size=(10_000, 2))
sevens = (rolls.sum(axis=1) == 7).mean()
print(round(sevens, 3))   # about 0.167
```

You have finished the NumPy tutorial. Continue with **Pandas** to work with tables of data.
