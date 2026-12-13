---
title: Comparing groups - t-tests and chi-square tests
summary: The classic tests data scientists use every day, with SciPy - the two-sample t-test for averages, the paired t-test for before/after data, and the chi-square test for counts in categories - plus effect sizes and the danger of testing many things at once.
chapter: Drawing conclusions
minutes: 14
quiz:
  - q: "You want to know whether average delivery time differs between two couriers. Which test fits?"
    kind: single
    options: ["A two-sample t-test", "A chi-square test", "A paired t-test"]
    correct: [0]
    explain: "Two separate groups and a numeric measurement: a two-sample (independent) t-test. Welch's version does not assume equal spreads."
  - q: "The same 20 students take a test before and after a course. Which test fits?"
    kind: single
    options: ["A paired t-test", "A two-sample t-test", "A chi-square test"]
    correct: [0]
    explain: "Each student has two linked measurements. A paired test looks at each student's change, which removes the differences between students."
  - q: "Which test compares counts in categories, such as 'device' versus 'bought or not'?"
    kind: single
    options: ["The chi-square test of independence", "The t-test", "The correlation coefficient"]
    correct: [0]
    explain: "A chi-square test compares observed counts in a table with the counts expected if the two variables were unrelated."
  - q: "You test 20 unrelated page changes at the 0.05 level and none has any real effect. About how many will look 'significant' anyway?"
    kind: single
    options: ["About 1", "None", "About 10"]
    correct: [0]
    explain: "A 0.05 threshold means about 1 in 20 tests of nothing gives a false alarm. With many tests, adjust the threshold or confirm with new data."
---
The previous page answered "could this difference be luck?" with simulation. In practice you will also meet the classic **formula-based tests**, which are built into every statistics library and appear in almost every analysis report. This page covers the three you will use most, with the `scipy.stats` module, and how to report them honestly.

All three follow the same recipe you already know:

1. Assume there is **no real difference** (the **null hypothesis**).
2. Measure how far the data is from what that assumption predicts (the **test statistic**).
3. Turn that into a **p-value**: how often a difference at least this large would appear by luck alone.

## The two-sample t-test: comparing two averages

A delivery company compares two couriers. Are FastShip's deliveries really quicker on average, or is the difference in this sample just luck? Here are **Sample** delivery times in hours:

```python
import numpy as np
from scipy import stats

rng = np.random.default_rng(14)
city_post = rng.normal(26, 6, 40).round(1)
fast_ship = rng.normal(22, 6, 35).round(1)
print("CityPost mean:", city_post.mean().round(2), " FastShip mean:", fast_ship.mean().round(2))

result = stats.ttest_ind(city_post, fast_ship, equal_var=False)
print(f"t = {result.statistic:.2f}, p-value = {result.pvalue:.4f}")
```

```text
CityPost mean: 26.18  FastShip mean: 21.98
t = 3.03, p-value = 0.0034
```

`ttest_ind` compares two independent groups. `equal_var=False` gives **Welch's t-test**, which does not assume the two groups have the same spread; it is the safer default and you should normally use it.

The **t statistic** is the difference between the means divided by its standard error, so it says "how many standard errors apart are the two averages?". Here the p-value is well below 0.05: if the couriers were really equally fast, a gap this large would be rare. We have good evidence that FastShip is quicker on average.

A t-test assumes the data in each group is roughly normal, or that the groups are large enough (a few dozen each) for the averages to behave normally anyway. With very skewed data and small groups, use the permutation test from the previous page instead.

## Effect size: how big is the difference?

A p-value tells you whether a difference is probably real, not whether it **matters**. Always report the difference itself, with a confidence interval, and often a standardised effect size such as **Cohen's d**: the difference in means divided by the pooled standard deviation.

```python
import numpy as np
from scipy import stats

rng = np.random.default_rng(14)
city_post = rng.normal(26, 6, 40).round(1)
fast_ship = rng.normal(22, 6, 35).round(1)

diff = city_post.mean() - fast_ship.mean()
pooled_sd = np.sqrt((city_post.var(ddof=1) + fast_ship.var(ddof=1)) / 2)
print(f"difference: {diff:.2f} hours")
print(f"Cohen's d: {diff / pooled_sd:.2f}")

ci = stats.ttest_ind(city_post, fast_ship, equal_var=False).confidence_interval(0.95)
print(f"95% confidence interval for the difference: {ci.low:.2f} to {ci.high:.2f} hours")
```

```text
difference: 4.20 hours
Cohen's d: 0.69
95% confidence interval for the difference: 1.44 to 6.97 hours
```

As a rough guide, a d of about 0.2 is a small effect, 0.5 medium and 0.8 large, so 0.69 is a medium-to-large difference. The confidence interval says the true difference is plausibly anywhere in that range. A report such as "FastShip delivered about 4 hours faster on average (95% CI roughly 1.4 to 7 hours, p = 0.003)" is far more useful than "p < 0.05".

## The paired t-test: before and after

Sometimes the two sets of numbers belong to the **same** people or things: a score before and after a course, the speed of the same 12 web pages before and after an optimisation. Then the right question is about each item's **change**, and you use a **paired** test:

```python
import numpy as np
from scipy import stats

before = np.array([62, 71, 55, 80, 67, 74, 58, 69, 77, 63, 70, 66])
after  = np.array([66, 74, 57, 85, 70, 73, 64, 72, 80, 64, 76, 69])
change = after - before
print("changes:", change)
print("average change:", change.mean().round(2))

paired = stats.ttest_rel(after, before)
print(f"paired t-test:      p-value = {paired.pvalue:.5f}")
wrong = stats.ttest_ind(after, before, equal_var=False)
print(f"two-sample (wrong): p-value = {wrong.pvalue:.3f}")
```

```text
changes: [ 4  3  2  5  3 -1  6  3  3  1  6  3]
average change: 3.17
paired t-test:      p-value = 0.00018
two-sample (wrong): p-value = 0.314
```

Eleven of the twelve students improved, by about 3.2 points on average. The paired test sees this clearly. The two-sample test, used wrongly here, mixes the change with the large differences **between** students (some score in the 50s, others in the 70s) and misses the effect completely. Always check whether your data is paired.

## The chi-square test: counts in categories

When both variables are categories, you compare **counts**. An online shop wants to know whether the device a visitor uses is related to whether they buy:

```python
import pandas as pd
from scipy import stats

table = pd.DataFrame(
    {"bought": [120, 95, 18], "did not buy": [880, 1105, 182]},
    index=["laptop", "phone", "tablet"],
)
print(table)
print((table["bought"] / table.sum(axis=1)).round(3).rename("buy rate"))

result = stats.chi2_contingency(table)
print(f"chi-square = {result.statistic:.2f}, p-value = {result.pvalue:.4f}")
print("expected counts if device did not matter:")
print(pd.DataFrame(result.expected_freq, index=table.index, columns=table.columns).round(1))
```

```text
        bought  did not buy
laptop     120          880
phone       95         1105
tablet      18          182
laptop    0.120
phone     0.079
tablet    0.090
Name: buy rate, dtype: float64
chi-square = 10.50, p-value = 0.0052
expected counts if device did not matter:
        bought  did not buy
laptop    97.1        902.9
phone    116.5       1083.5
tablet    19.4        180.6
```

The **chi-square test of independence** first works out the counts you would **expect** if device and buying were unrelated (each device would have the overall buy rate). Then it measures how far the observed counts are from those expected counts. Laptop users bought more than expected and phone users fewer, and the small p-value says a pattern this strong would rarely appear by luck.

The test needs counts, not percentages, and the expected count in each cell should be at least about 5. It tells you **that** the variables are related, not **how**: look at the rates (12% for laptops against about 8% for phones and 9% for tablets) to describe the relationship.

## Testing many things at once

Every test at the 0.05 level has a 5% chance of a false alarm when there is no real effect. Run 20 such tests and you should expect about one "significant" result from luck alone (sometimes none, sometimes two or three). This is the **multiple comparisons** problem, and it is behind many headlines that later turn out to be wrong.

```python
import numpy as np
from scipy import stats

rng = np.random.default_rng(0)
false_alarms = 0
for test in range(20):
    a = rng.normal(50, 10, 100)   # both groups come from
    b = rng.normal(50, 10, 100)   # exactly the same distribution
    if stats.ttest_ind(a, b, equal_var=False).pvalue < 0.05:
        false_alarms += 1
print("'significant' results with no real effect:", false_alarms, "of 20")
```

```text
'significant' results with no real effect: 2 of 20
```

Ways to protect yourself:

- **Decide in advance** which comparison is the main question, before looking at the data.
- **Adjust the threshold.** The simple **Bonferroni** correction divides 0.05 by the number of tests: with 20 tests, only p-values below 0.0025 count.
- **Confirm** a surprising result with new data before acting on it.

## Which test should I use?

| Question | Data | Test | SciPy |
|---|---|---|---|
| Do two groups have different averages? | Numeric, two separate groups | Welch's t-test | `stats.ttest_ind(a, b, equal_var=False)` |
| Did the same items change? | Numeric, two linked measurements | Paired t-test | `stats.ttest_rel(after, before)` |
| Are two categorical variables related? | Counts in a table | Chi-square test | `stats.chi2_contingency(table)` |
| Any of the above, with few or very skewed values | Any | Permutation test | simulation (previous page) or `stats.permutation_test` |

## Common mistakes

- **Using a two-sample test on paired data.** You throw away the pairing and can miss a clear effect.
- **Reporting only "p < 0.05".** Give the difference, a confidence interval and the p-value.
- **Feeding percentages into chi-square.** It needs the raw counts.
- **Testing until something is significant.** With enough tests, something always is. Decide your question first or correct for many tests.
- **Reading "not significant" as "no difference".** It may only mean the sample was too small to tell.

## Summary

- Classic tests start from "no difference", measure how far the data is from that, and give a p-value.
- Welch's two-sample t-test compares two group averages; the paired t-test compares before and after for the same items.
- The chi-square test checks whether two categorical variables are related, using counts.
- Report effect sizes and confidence intervals, not only p-values.
- Many tests produce false alarms; plan your main question, adjust the threshold, and confirm with new data.
