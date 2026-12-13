---
title: Distributions and the normal curve
summary: What a distribution is, frequency tables and histograms in text, skewness, the normal distribution, the 68-95-99.7 rule, and simulating data with NumPy.
chapter: Describing data
minutes: 12
quiz:
  - q: "In a normal distribution, roughly what share of values lie within one standard deviation of the mean?"
    kind: single
    options: ["50%", "68%", "95%"]
    correct: [1]
    explain: "The 68-95-99.7 rule: about 68% within 1 std, 95% within 2, 99.7% within 3."
  - q: "Incomes have a long tail of very high values. What shape is that?"
    kind: single
    options: ["Skewed to the right", "Skewed to the left", "Symmetric"]
    correct: [0]
    explain: "A long tail towards large values is called right (or positive) skew. The mean is then larger than the median."
  - q: "Why do simulations set a seed, as in np.random.default_rng(42)?"
    kind: single
    options: ["So the same random numbers come out every run", "To make the numbers more random", "To make it faster"]
    correct: [0]
    explain: "A seed makes random results repeatable, which is essential for checking and sharing work."
  - q: "What does a histogram show?"
    kind: single
    options: ["How many values fall into each range (bin)", "Each value in order", "The average of each column"]
    correct: [0]
    explain: "A histogram groups values into bins and shows the count in each bin, which reveals the shape of the data."
---
A **distribution** describes which values appear in your data and how often. Averages and spreads summarise it with a couple of numbers, but the full distribution shows its *shape*: is it symmetric, does it have a long tail, are there two separate groups? Many statistical methods assume a particular shape, most often the bell-shaped **normal distribution**, so recognising shapes is a key skill.

## Frequency tables

The simplest view of a distribution is a table of counts. For a small set of possible values, count each value:

```python
from collections import Counter

stars = [5, 4, 5, 3, 5, 4, 2, 5, 4, 5, 1, 4, 5]
counts = Counter(stars)
for value in range(1, 6):
    print(value, "*" * counts[value], counts[value])
```

```text
1 * 1
2 * 1
3 * 1
4 **** 4
5 ****** 6
```

The row of stars is a tiny bar chart. Even in text it shows that most ratings are high and low ratings are rare.

## Histograms: counts in ranges

For continuous numbers, almost every value is different, so we count values in **ranges** called *bins*. This is a **histogram**. NumPy computes the counts:

```python
import numpy as np

heights = np.array([158, 162, 165, 166, 168, 170, 171, 171, 173, 174,
                    175, 176, 177, 179, 180, 182, 185, 191])
counts, edges = np.histogram(heights, bins=[155, 165, 175, 185, 195])
for n, left, right in zip(counts, edges[:-1], edges[1:]):
    print(f"{left}-{right}: {'#' * n} {n}")
```

```text
155-165: ## 2
165-175: ######## 8
175-185: ###### 6
185-195: ## 2
```

The number of bins changes what you see. Too few bins hide the shape; too many make every bin tiny and noisy. Trying a few bin sizes is normal. In the visualization course you will draw real histograms.

## Shapes of distributions

Three shapes come up again and again:

- **Symmetric**: the left and right sides mirror each other. Mean and median are close. Example: adult heights.
- **Skewed to the right** (positive skew): a long tail of large values. The mean is bigger than the median. Examples: incomes, house prices, time spent on a website.
- **Skewed to the left** (negative skew): a long tail of small values. The mean is smaller than the median. Example: scores on an easy exam, where most people score high.

Pandas can measure skewness: about 0 means symmetric, positive means a right tail, negative means a left tail.

```python
import pandas as pd

symmetric = pd.Series([4, 5, 5, 6, 6, 6, 7, 7, 8])
right_tail = pd.Series([1, 1, 2, 2, 2, 3, 3, 9, 20])
print(round(symmetric.skew(), 2), round(right_tail.skew(), 2))
print("right tail: mean", round(right_tail.mean(), 2), "median", right_tail.median())
```

```text
0.0 2.31
right tail: mean 4.78 median 2.0
```

Some data has **two peaks** (it is *bimodal*), for example the heights of a group with both children and adults. A single mean then describes neither group; split the data first.

## The normal distribution

The **normal distribution** is the famous bell curve: symmetric, with most values near the mean and fewer and fewer further away. It is described completely by two numbers, its mean and its standard deviation. Many measurements are roughly normal, such as heights, measurement errors and test scores, because they come from adding up many small independent effects.

NumPy can generate normal random numbers. A random number generator with a **seed** gives the same numbers every run, so results can be checked:

```python
import numpy as np

rng = np.random.default_rng(42)
scores = rng.normal(loc=70, scale=10, size=10_000)
print("mean", round(scores.mean(), 2), "std", round(scores.std(), 2))
print("first five:", np.round(scores[:5], 1))
```

```text
mean 69.9 std 10.06
first five: [73.  59.6 77.5 79.4 50.5]
```

`loc` is the mean and `scale` the standard deviation. With 10,000 values the sample mean and std land very close to 70 and 10.

## The 68-95-99.7 rule

For normal data, a simple rule describes where values fall:

- about **68%** lie within 1 standard deviation of the mean,
- about **95%** within 2 standard deviations,
- about **99.7%** within 3 standard deviations.

Let us check it on the simulated scores:

```python
import numpy as np

rng = np.random.default_rng(42)
scores = rng.normal(70, 10, 10_000)
mean, std = scores.mean(), scores.std()
for k in (1, 2, 3):
    share = np.mean(np.abs(scores - mean) < k * std)
    print(f"within {k} std: {share:.1%}")
```

```text
within 1 std: 68.2%
within 2 std: 95.5%
within 3 std: 99.7%
```

This rule is a quick sanity check in practice. If a process is roughly normal with mean 70 and std 10, a value of 105 (3.5 standard deviations above) is very unusual and worth a look.

## Probabilities from the normal curve

The `statistics` module has a `NormalDist` class that answers questions such as "what share of values is below 85?" without any simulation:

```python
from statistics import NormalDist

scores = NormalDist(mu=70, sigma=10)
print("below 85:", round(scores.cdf(85), 3))
print("between 60 and 80:", round(scores.cdf(80) - scores.cdf(60), 3))
print("top 10% starts at:", round(scores.inv_cdf(0.90), 1))
```

```text
below 85: 0.933
between 60 and 80: 0.683
top 10% starts at: 82.8
```

- `cdf(x)` (the *cumulative distribution function*) gives the share of values below `x`.
- `inv_cdf(p)` goes the other way: the value below which a share `p` of the data lies.

## Other common distributions

Not everything is normal. A few others you will meet:

- **Uniform**: every value in a range is equally likely, such as a fair die (`rng.integers(1, 7)`).
- **Binomial**: the number of successes in a fixed number of yes/no trials, such as how many of 20 visitors buy something (`rng.binomial(20, 0.1)`).
- **Poisson**: counts of events in a time period, such as support calls per hour (`rng.poisson(4)`).

```python
import numpy as np

rng = np.random.default_rng(7)
print("dice:  ", rng.integers(1, 7, size=10))
print("buyers:", rng.binomial(20, 0.1, size=10))
print("calls: ", rng.poisson(4, size=10))
```

```text
dice:   [6 4 5 6 4 5 6 2 1 2]
buyers: [4 0 3 3 2 1 1 1 2 2]
calls:  [6 2 6 0 3 0 4 5 3 3]
```

## Common mistakes

- **Assuming everything is normal.** Check the shape (with a histogram or the skewness) before using rules made for normal data.
- **Forgetting the seed** in simulations, so nobody can reproduce your numbers.
- **Choosing bins that hide the story.** Try a few bin widths.
- **Using one mean for bimodal data.** Split the groups first.

## Summary

- A distribution shows which values occur and how often; frequency tables and histograms reveal its shape.
- Data can be symmetric, skewed right (mean > median) or skewed left (mean < median), and sometimes has two peaks.
- The normal distribution is set by its mean and standard deviation; about 68%, 95% and 99.7% of values lie within 1, 2 and 3 standard deviations.
- `NormalDist` answers "what share is below x?" and `default_rng(seed)` makes repeatable simulations.
