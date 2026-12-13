---
title: Samples, confidence intervals and A/B tests
summary: How sample averages vary, the standard error, confidence intervals with the bootstrap, and deciding whether an A/B test difference is real with a permutation test.
chapter: Drawing conclusions
minutes: 14
quiz:
  - q: "What happens to the standard error of a mean when the sample gets 4 times bigger?"
    kind: single
    options: ["It halves", "It quarters", "It stays the same"]
    correct: [0]
    explain: "The standard error is std / √n. Four times the data means √4 = 2 times smaller error."
  - q: "What does a 95% confidence interval of 42 to 48 for the average order value mean?"
    kind: single
    options: ["A method that gives intervals containing the true average 95% of the time produced 42 to 48", "95% of orders are between 42 and 48", "The average is 45 for sure"]
    correct: [0]
    explain: "The 95% describes how often the method captures the true value, not where individual orders fall."
  - q: "An A/B test gives a p-value of 0.30. What should you conclude?"
    kind: single
    options: ["The difference could easily be luck; there is no good evidence of a real difference", "Version B is 30% better", "Version A is better"]
    correct: [0]
    explain: "A p-value of 0.30 means a difference this big would appear 30% of the time even if the versions were the same."
  - q: "Why are users randomly split between versions in an A/B test?"
    kind: single
    options: ["So that the only systematic difference between the groups is the version they saw", "To make the test faster", "Random splits are required by law"]
    correct: [0]
    explain: "Randomisation balances everything else between the groups, so a real difference in results can be blamed on the version."
---
Most data is a **sample**, and a different sample would give slightly different numbers. If 1,000 visitors spent 47.20 dollars on average, the average of *all* visitors is probably close to 47.20, but how close? And if a new page design gets a 5.5% conversion rate against 5.0% for the old one, is the new design really better, or was it luck? This page answers both questions with two simple, modern ideas that rely on simulation rather than formulas: the **bootstrap** and the **permutation test**.

## Sample averages vary

Imagine a population of 100,000 order values. We usually cannot see it all, so we take samples. Watch how the sample mean changes from sample to sample:

```python
import numpy as np

rng = np.random.default_rng(0)
population = rng.gamma(shape=2.0, scale=25.0, size=100_000)
print("true mean:", round(population.mean(), 2))

for n in (10, 100, 1000):
    means = [rng.choice(population, n).mean() for _ in range(5)]
    print(f"n={n:<5}", np.round(means, 1))
```

```text
true mean: 50.07
n=10    [47.8 61.9 48.8 40.6 31.7]
n=100   [43.9 49.5 47.8 48.6 50.9]
n=1000  [50.  48.1 50.5 49.3 48.8]
```

Small samples give wildly different averages; large samples land close to the true mean. This variation between samples is called **sampling variability**, and it is the reason we need intervals rather than single numbers.

## The standard error

The **standard error (SE)** of a mean measures how much sample means typically vary. For a sample of size `n` with standard deviation `s`:

`SE = s / √n`

```python
import numpy as np

rng = np.random.default_rng(0)
population = rng.gamma(2.0, 25.0, 100_000)
for n in (100, 400, 1600):
    sample = rng.choice(population, n)
    se = sample.std(ddof=1) / np.sqrt(n)
    print(f"n={n:<5} mean={sample.mean():6.2f}  SE={se:5.2f}")
```

```text
n=100   mean= 43.95  SE= 3.24
n=400   mean= 48.19  SE= 1.75
n=1600  mean= 49.54  SE= 0.89
```

Each time the sample gets 4 times bigger, the standard error roughly halves. Precision improves with more data, but slowly: to halve the error you need four times the data.

## Confidence intervals

A **confidence interval** is a range of plausible values for the population value. A 95% confidence interval comes from a method that, used on many samples, captures the true value 95% of the time.

For a mean from a reasonably large sample, a common approximation is `mean ± 1.96 × SE`:

```python
import numpy as np

rng = np.random.default_rng(5)
orders = rng.gamma(2.0, 25.0, 400)
mean = orders.mean()
se = orders.std(ddof=1) / np.sqrt(len(orders))
print(f"mean {mean:.2f}, 95% CI {mean - 1.96 * se:.2f} to {mean + 1.96 * se:.2f}")
```

```text
mean 51.04, 95% CI 47.71 to 54.37
```

The number 1.96 comes from the normal distribution: 95% of a normal curve lies within 1.96 standard deviations of its mean.

## The bootstrap

Formulas exist for means and percentages, but what about a median, or a ratio? The **bootstrap** works for almost any statistic. The idea is clever and simple: treat your sample as a stand-in for the population, and draw many new samples **from your sample, with replacement** (so a value can be picked more than once). Compute the statistic for each, and look at how it varies.

```python
import numpy as np

rng = np.random.default_rng(5)
orders = rng.gamma(2.0, 25.0, 400)

boot_medians = [np.median(rng.choice(orders, len(orders), replace=True)) for _ in range(5000)]
low, high = np.percentile(boot_medians, [2.5, 97.5])
print(f"median {np.median(orders):.2f}, 95% bootstrap CI {low:.2f} to {high:.2f}")
```

```text
median 44.09, 95% bootstrap CI 39.95 to 47.83
```

The middle 95% of the 5,000 bootstrap medians gives the interval. This is the *percentile bootstrap*, and it is widely used in industry because it needs no special formula.

## A/B tests

An **A/B test** is an experiment: users are **randomly** split into two groups, group A sees the current version and group B sees a new one. Because the split is random, the groups are alike in everything except the version, so a real difference in results can be blamed on the version.

Here is a test of a new checkout page:

```python
import numpy as np

rng = np.random.default_rng(11)
a = rng.random(4000) < 0.050   # old page: True = bought
b = rng.random(4000) < 0.058   # new page
print("A:", a.sum(), "of", len(a), f"= {a.mean():.2%}")
print("B:", b.sum(), "of", len(b), f"= {b.mean():.2%}")
print(f"difference: {b.mean() - a.mean():.2%}")
```

```text
A: 192 of 4000 = 4.80%
B: 230 of 4000 = 5.75%
difference: 0.95%
```

B looks better. But even if both pages were exactly equally good, the two groups would almost never get the same rate, because of sampling variability. The question is: **how surprising is a difference this big if there is really no difference?**

## The permutation test and the p-value

If the version made no difference, the labels "A" and "B" would be meaningless: we could shuffle them and get similar differences. A **permutation test** does exactly that, thousands of times, and checks how often a shuffled difference is at least as big as the real one. That share is the **p-value**.

```python
import numpy as np

rng = np.random.default_rng(11)
a = rng.random(4000) < 0.050
b = rng.random(4000) < 0.058
observed = b.mean() - a.mean()

both = np.concatenate([a, b])
diffs = []
for _ in range(5000):
    rng.shuffle(both)
    diffs.append(both[4000:].mean() - both[:4000].mean())
p_value = np.mean(np.abs(diffs) >= abs(observed))
print(f"observed difference {observed:.4f}, p-value {p_value:.3f}")
```

```text
observed difference 0.0095, p-value 0.063
```

Here about 6% of the shuffles produced a difference at least as big as the real one. The new page looks better, but a gap this size would turn up fairly often by luck alone, so the evidence is not strong yet. Running the test longer, with more users, would settle it.

In general, a **small p-value** (a common threshold is 0.05) means the observed difference would rarely appear by luck alone, so we have evidence of a real effect. A large p-value means luck is a reasonable explanation: not proof that there is no difference, just not enough evidence.

## What a p-value is not

- It is **not** the probability that the new version is better.
- It says **nothing about the size** of the effect. With millions of users, a tiny and useless difference can have a very small p-value. Always report the difference with a confidence interval.
- Checking the result every day and stopping as soon as p < 0.05 inflates false alarms. Decide the sample size before the test starts.

## Common mistakes

- **Reporting a single number without uncertainty.** Give an interval.
- **Comparing groups that were not randomised** and calling the difference an effect.
- **Running many tests and reporting only the "significant" one.** With 20 tests, one will usually pass p < 0.05 by luck.
- **Confusing "not significant" with "no effect".** The test may simply be too small.

## Summary

- Sample statistics vary from sample to sample; the standard error (s / √n) measures how much.
- A 95% confidence interval comes from a method that captures the true value 95% of the time.
- The bootstrap resamples your data with replacement to build intervals for almost any statistic.
- In an A/B test, random assignment makes the groups comparable; a permutation test gives the p-value.
- A small p-value means the difference is unlikely to be luck alone; always report the effect size too.
