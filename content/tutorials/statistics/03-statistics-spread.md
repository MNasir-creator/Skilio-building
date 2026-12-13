---
title: Spread - range, variance, standard deviation and quartiles
summary: How far values are from each other and from the average, with range, variance, standard deviation, quartiles, the IQR, z-scores and outlier rules.
chapter: Describing data
minutes: 13
quiz:
  - q: "Two classes both have a mean score of 70. Class A's standard deviation is 3, class B's is 15. What does that tell you?"
    kind: single
    options: ["Class A's scores are much closer together", "Class B did better", "Nothing, the means are equal"]
    correct: [0]
    explain: "A small standard deviation means values sit close to the mean; a large one means they are spread widely."
  - q: "Why does the sample variance divide by n - 1 instead of n?"
    kind: single
    options: ["To correct for a sample's tendency to underestimate the population's spread", "To make the number smaller", "Because Python counts from zero"]
    correct: [0]
    explain: "A sample's values sit closer to their own mean than to the population mean, so dividing by n - 1 corrects the underestimate."
  - q: "What is the interquartile range (IQR)?"
    kind: single
    options: ["Max minus min", "The third quartile minus the first quartile", "The mean minus the median"]
    correct: [1]
    explain: "The IQR is Q3 - Q1: the width of the middle half of the data."
  - q: "A value has a z-score of -2. What does that mean?"
    kind: single
    options: ["It is 2 standard deviations below the mean", "It is 2 units below the mean", "It is an error"]
    correct: [0]
    explain: "A z-score counts how many standard deviations a value is from the mean; negative means below."
---
Knowing the average is only half the story. Two delivery companies can both deliver in 3 days on average, but one always takes 3 days while the other takes anything from 1 to 8 days. You would choose the first one for an important parcel. **Spread** (also called *dispersion* or *variability*) measures how far values are from each other. This page covers the range, variance, standard deviation, quartiles, the interquartile range, z-scores and two common outlier rules.

## The range

The **range** is the simplest spread: the largest value minus the smallest.

```python
fast = [3, 3, 3, 3, 3, 3]
slow = [1, 2, 3, 3, 4, 5]
print("fast:", max(fast) - min(fast))
print("slow:", max(slow) - min(slow))
```

```text
fast: 0
slow: 4
```

The range is easy to explain, but it only looks at two values. A single outlier makes it huge, so it is rarely used alone.

## Variance and standard deviation

The **standard deviation** is the most used measure of spread. It is roughly "the typical distance of a value from the mean". It is built in a few steps:

1. Find the mean.
2. For each value, find its distance from the mean (the *deviation*).
3. Square each deviation (so negative and positive distances do not cancel out).
4. Average the squares. This is the **variance**.
5. Take the square root, to get back to the original units. This is the **standard deviation**.

```python
import math

days = [1, 2, 3, 3, 4, 5]
mean = sum(days) / len(days)
squares = [(d - mean) ** 2 for d in days]
variance = sum(squares) / len(days)
print("mean", mean)
print("squared deviations", [round(s, 2) for s in squares])
print("variance", round(variance, 3), "std", round(math.sqrt(variance), 3))
```

```text
mean 3.0
squared deviations [4.0, 1.0, 0.0, 0.0, 1.0, 4.0]
variance 1.667 std 1.291
```

The variance is in "squared days", which is hard to imagine, so we usually report the standard deviation in plain days.

## Population or sample?

There are two versions of the formula. If your data is the **whole population**, divide by `n`. If it is a **sample** and you want to estimate the population's spread, divide by `n - 1`. A sample's values tend to sit a little closer to their own mean than to the true population mean, so dividing by the smaller `n - 1` corrects that underestimate.

Python makes the difference explicit, and NumPy and Pandas use different defaults, which surprises many people:

```python
import statistics
import numpy as np
import pandas as pd

days = [1, 2, 3, 3, 4, 5]
print("population:", round(statistics.pstdev(days), 3))
print("sample:    ", round(statistics.stdev(days), 3))
print("NumPy std():   ", round(np.std(days), 3))
print("Pandas .std(): ", round(pd.Series(days).std(), 3))
print("NumPy ddof=1:  ", round(np.std(days, ddof=1), 3))
```

```text
population: 1.291
sample:     1.414
NumPy std():    1.291
Pandas .std():  1.414
NumPy ddof=1:   1.414
```

NumPy divides by `n` by default, and Pandas divides by `n - 1`. The argument `ddof` ("delta degrees of freedom") chooses: `ddof=0` divides by `n`, `ddof=1` divides by `n - 1`. With large datasets the two answers are almost equal; with small ones the difference matters.

## Quartiles and percentiles

**Percentiles** split sorted data into 100 parts. The 90th percentile is the value below which 90% of the data lies. Three percentiles are so common they have their own name, the **quartiles**:

- **Q1** (25th percentile): a quarter of the values are below it.
- **Q2** (50th percentile): the median.
- **Q3** (75th percentile): three quarters are below it.

```python
import numpy as np

wait = np.array([2, 3, 3, 4, 5, 5, 6, 7, 8, 9, 12, 30])
q1, q2, q3 = np.percentile(wait, [25, 50, 75])
print("Q1", q1, "median", q2, "Q3", q3)
print("90th percentile", round(np.percentile(wait, 90), 2))
```

```text
Q1 3.75 median 5.5 Q3 8.25
90th percentile 11.7
```

There are several slightly different ways to compute percentiles between two data points; NumPy and Pandas use linear interpolation by default. Do not worry if another tool gives a slightly different value for small datasets.

## The interquartile range

The **interquartile range (IQR)** is `Q3 - Q1`: the width of the middle half of the data. Like the median, it ignores the extreme values, so it is a robust measure of spread.

```python
import numpy as np

wait = np.array([2, 3, 3, 4, 5, 5, 6, 7, 8, 9, 12, 30])
q1, q3 = np.percentile(wait, [25, 75])
iqr = q3 - q1
print("IQR", iqr)
print("std", round(wait.std(ddof=1), 2))
```

```text
IQR 4.5
std 7.54
```

The single 30-minute wait inflates the standard deviation, while the IQR describes the usual waits.

## The 1.5 × IQR outlier rule

A popular rule marks a value as an outlier if it is more than 1.5 IQRs below Q1 or above Q3. Box plots, which you will draw in the visualization course, use exactly this rule for their "whiskers".

```python
import numpy as np

wait = np.array([2, 3, 3, 4, 5, 5, 6, 7, 8, 9, 12, 30])
q1, q3 = np.percentile(wait, [25, 75])
iqr = q3 - q1
low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr
print("normal range:", low, "to", high)
print("outliers:", wait[(wait < low) | (wait > high)])
```

```text
normal range: -3.0 to 15.0
outliers: [30]
```

## Z-scores

A **z-score** says how many standard deviations a value is from the mean:

`z = (value - mean) / standard deviation`

A z-score of 0 is exactly average, +1 is one standard deviation above, -2 is two below. Z-scores let you compare values measured in different units. Was a student better at maths or at reading, when the tests have different scales?

```python
import numpy as np

maths = np.array([55, 62, 70, 71, 75, 80, 90])
reading = np.array([310, 340, 355, 360, 380, 395, 420])

def z(value, data):
    return (value - data.mean()) / data.std()

print("maths 80:   ", round(z(80, maths), 2))
print("reading 395:", round(z(395, reading), 2))
```

```text
maths 80:    0.77
reading 395: 0.87
```

The reading score is the better result: it is 0.87 standard deviations above its group's average, against 0.77 for maths. The raw numbers 80 and 395 could not tell you that. Values with |z| above 3 are often treated as outliers when data is roughly bell-shaped.

## Spread in Pandas

Pandas has all of these in one place:

```python
import pandas as pd

df = pd.DataFrame({
    "team": ["A", "A", "A", "B", "B", "B"],
    "days": [3, 3, 4, 1, 5, 8],
})
print(df.groupby("team")["days"].agg(["mean", "std", "min", "max"]))
print(df["days"].quantile([0.25, 0.5, 0.75]))
```

```text
          mean       std  min  max
team                              
A     3.333333  0.577350    3    4
B     4.666667  3.511885    1    8
0.25    3.00
0.50    3.50
0.75    4.75
Name: days, dtype: float64
```

Team A averages 3.3 days and team B 4.7, but the bigger difference is in the spread: team B's standard deviation is about 3.5 days against about 0.6 for team A, so team B is far less predictable.

## Common mistakes

- **Mixing up NumPy's and Pandas' defaults** (`n` versus `n - 1`) and then wondering why the numbers differ.
- **Reporting a standard deviation for very skewed data.** Use the IQR (and the median) instead.
- **Deleting every outlier automatically.** A rule only flags values; you still decide whether each one is an error or real.
- **Comparing spreads of values with different units** without converting to z-scores or percentages.

## Summary

- The range is max minus min, simple but fragile.
- Variance averages squared distances from the mean; the standard deviation is its square root, in the original units.
- Divide by `n - 1` for a sample (`ddof=1`). NumPy defaults to `n`, Pandas to `n - 1`.
- Quartiles split sorted data into four parts; the IQR (Q3 - Q1) is a robust spread.
- The 1.5 × IQR rule and |z| > 3 are common ways to flag outliers.
