---
title: NumPy random numbers
summary: Generate repeatable random data with a seeded Generator - integers, floats, normal and other distributions, random choices, shuffling and a Monte Carlo simulation.
chapter: Computing
minutes: 11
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
  - q: "What does `rng.normal(loc=165, scale=8, size=1000)` produce?"
    kind: single
    options: ["1000 values evenly spread from 157 to 173", "1000 values from a bell curve centred on 165 with standard deviation 8", "1000 copies of 165"]
    correct: [1]
    explain: "loc is the mean and scale the standard deviation."
  - q: "What does `replace=False` mean in rng.choice?"
    kind: single
    options: ["The same item cannot be picked twice", "The array is not changed", "Items are replaced by new ones"]
    correct: [0]
    explain: "Sampling without replacement, like drawing names from a hat."
  - q: "Which is the modern way to create random numbers?"
    kind: single
    options: ["np.random.rand()", "np.random.default_rng() and its methods", "random.random() on each element"]
    correct: [1]
    explain: "The Generator API is recommended; the old np.random.* functions remain for older code."
---
Random numbers are surprisingly useful in data work. You use them to **simulate** situations that are hard to calculate exactly (how long will the queue be?), to create **test data** for your programs, to **sample** a subset of a large dataset, to **shuffle** data before splitting it for machine learning, and to estimate uncertainty. NumPy's random module generates millions of random values in a fraction of a second, from many different distributions.

The numbers are **pseudo-random**: produced by a deterministic algorithm that looks random. That is a feature: with the same starting point (the **seed**) you get exactly the same numbers again, which makes results repeatable.

## The Generator

The modern way to make random numbers is to create a **Generator** with `np.random.default_rng`, then call its methods:

```python
import numpy as np

rng = np.random.default_rng(seed=42)
print(rng.random(3))
print(rng.integers(1, 7, size=5))
```

```text
[0.77395605 0.43887844 0.85859792]
[1 5 2 1 4]
```

- `rng.random(n)` gives floats in the range 0 (included) to 1 (excluded).
- `rng.integers(low, high, size)` gives whole numbers from `low` up to, but **not including**, `high`. For dice use `1, 7`.

You will see older code using `np.random.rand()`, `np.random.randint()` and `np.random.seed()`. They still work, but the Generator is recommended: it has better statistical properties and keeps the state in an object you control instead of a hidden global.

## Seeds and repeatability

With the same seed, a Generator produces the same sequence every time:

```python
import numpy as np

a = np.random.default_rng(seed=7).integers(0, 100, size=5)
b = np.random.default_rng(seed=7).integers(0, 100, size=5)
c = np.random.default_rng(seed=8).integers(0, 100, size=5)
print(a, b, c)
print((a == b).all(), (a == c).all())
```

```text
[94 62 68 89 57] [94 62 68 89 57] [71 32 23 98 17]
True False
```

Use a fixed seed in tutorials, tests and reports, so anyone rerunning the code gets the same results. Leave the seed out (`np.random.default_rng()`) when you genuinely want different numbers each run, for example in a game.

Each call **advances** the generator, so the next numbers differ:

```python
import numpy as np

rng = np.random.default_rng(seed=1)
print(rng.integers(0, 10, size=3))
print(rng.integers(0, 10, size=3))
```

```text
[4 5 7]
[9 0 1]
```

## Shapes

Every method accepts a `size` that can be a shape, producing arrays of any dimension:

```python
import numpy as np

rng = np.random.default_rng(seed=3)
print(rng.integers(0, 10, size=(2, 4)))
print(rng.random((2, 2)).round(3))
print(rng.uniform(low=10, high=20, size=3).round(2))
```

```text
[[8 0 1 2]
 [1 8 8 5]]
[[0.094 0.433]
 [0.479 0.16 ]]
[17.35 11.14 13.91]
```

`rng.uniform(low, high)` spreads floats evenly over any range.

## Distributions

Real quantities are rarely spread evenly. Heights cluster around an average, waiting times are mostly short with occasional long ones. NumPy can draw from many **distributions**:

```python
import numpy as np

rng = np.random.default_rng(seed=0)
heights = rng.normal(loc=165, scale=8, size=10_000)
print("mean:", heights.mean().round(1), "std:", heights.std().round(1))
print("share within 1 std:", ((heights > 157) & (heights < 173)).mean().round(3))
```

```text
mean: 165.1 std: 8.0
share within 1 std: 0.682
```

The **normal** (bell curve) distribution has `loc` as its mean and `scale` as its standard deviation. About 68% of values fall within one standard deviation of the mean, as the last line confirms.

Other common distributions:

```python
import numpy as np

rng = np.random.default_rng(seed=0)
waits = rng.exponential(scale=5.0, size=10_000)
print("average wait:", waits.mean().round(2), "minutes")
arrivals = rng.poisson(lam=3.0, size=10_000)
print("customers per minute:", arrivals.mean().round(2), "max:", arrivals.max())
heads = rng.binomial(n=10, p=0.5, size=10_000)
print("heads in 10 flips, most common:", np.bincount(heads).argmax())
```

```text
average wait: 4.96 minutes
customers per minute: 3.0 max: 14
heads in 10 flips, most common: 5
```

| Method | Models |
|---|---|
| `uniform(low, high)` | any value in a range equally likely |
| `normal(mean, std)` | measurements: heights, errors, test scores |
| `exponential(scale)` | waiting times between events |
| `poisson(lam)` | counts per interval: customers per minute |
| `binomial(n, p)` | successes in n tries: heads in 10 flips |

## Random choices

`rng.choice` picks items from an array, with or without replacement and with optional weights:

```python
import numpy as np

rng = np.random.default_rng(seed=5)
names = np.array(["Amina", "Bilal", "Chen", "Dara", "Eman"])
print(rng.choice(names))
print(rng.choice(names, size=3, replace=False))
colours = np.array(["red", "green", "blue"])
picks = rng.choice(colours, size=1000, p=[0.6, 0.3, 0.1])
values, counts = np.unique(picks, return_counts=True)
print(dict(zip(values.tolist(), counts.tolist())))
```

```text
Dara
['Chen' 'Eman' 'Amina']
{'blue': 100, 'green': 270, 'red': 630}
```

- `replace=False` never picks the same item twice, like drawing names from a hat.
- `p` gives the probability of each item; the counts come out close to 60%, 30% and 10%.

## Shuffling

```python
import numpy as np

rng = np.random.default_rng(seed=2)
cards = np.arange(1, 11)
print(rng.permutation(cards))
print(cards)
rng.shuffle(cards)
print(cards)
```

```text
[ 3  1  8  7 10  6  4  5  9  2]
[ 1  2  3  4  5  6  7  8  9 10]
[ 4 10  5  6  7  9  8  2  3  1]
```

`permutation` returns a shuffled **copy**; `shuffle` shuffles **in place**. On a 2D array both shuffle the rows, keeping each row intact, which is what you want before a train/test split.

### Sampling rows of a dataset

```python
import numpy as np

rng = np.random.default_rng(seed=4)
data = np.arange(30).reshape(10, 3)
sample_idx = rng.choice(len(data), size=3, replace=False)
print(sample_idx)
print(data[sample_idx])
```

```text
[5 9 8]
[[15 16 17]
 [27 28 29]
 [24 25 26]]
```

Choosing random row **positions** and then indexing keeps all columns of each row together.

## A Monte Carlo simulation

**Monte Carlo** methods answer questions by simulating many random trials and counting outcomes. How often do two dice add up to 7?

```python
import numpy as np

rng = np.random.default_rng(seed=10)
rolls = rng.integers(1, 7, size=(100_000, 2))
totals = rolls.sum(axis=1)
print("share of sevens:", (totals == 7).mean().round(4))
print("exact answer:", round(6 / 36, 4))
values, counts = np.unique(totals, return_counts=True)
print("most common total:", values[counts.argmax()])
```

```text
share of sevens: 0.1659
exact answer: 0.1667
most common total: 7
```

The simulation gets very close to the exact answer of 1/6. The power of the method shows on questions that are hard to calculate. For example: a shop sees on average 3 customers a minute and can serve 4 a minute. How often is there a queue longer than 2 at the end of an hour-long rush?

```python
import numpy as np

rng = np.random.default_rng(seed=11)
trials, minutes = 2_000, 60
long_queue = 0
for _ in range(trials):
    queue = 0
    arrivals = rng.poisson(lam=3.0, size=minutes)
    for arriving in arrivals:
        queue = max(queue + arriving - 4, 0)
    long_queue += queue > 2
print("share of rushes ending with a queue over 2:", round(long_queue / trials, 3))
```

```text
share of rushes ending with a queue over 2: 0.12
```

Even with spare capacity on average, random bursts of customers sometimes leave a queue. Simulations like this guide decisions about staffing, stock levels and server capacity.

## Common mistakes

- **Forgetting that `integers` excludes the high value**: dice need `integers(1, 7)`.
- **No seed in a tutorial or test**, so results change on every run.
- **Mixing the old global `np.random.seed` with a Generator** and expecting one to control the other.
- **Shuffling columns separately** and breaking rows apart: shuffle row positions instead.
- **Trusting a simulation with too few trials**: more trials give more stable answers.

## Summary

- Create a Generator with `np.random.default_rng(seed)`; the same seed gives the same numbers.
- `random`, `integers` and `uniform` give basic random values; `size` sets the shape.
- `normal`, `exponential`, `poisson` and `binomial` model real-world quantities.
- `choice` samples with or without replacement and with weights; `permutation` and `shuffle` reorder.
- Monte Carlo simulation estimates answers by running many random trials.
