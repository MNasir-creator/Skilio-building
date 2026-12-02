---
title: Statistics with NumPy
summary: Describe data with percentiles and quartiles, find outliers with the IQR and z-scores, build histograms, measure correlation, and compute weighted and moving averages.
chapter: Applied NumPy
minutes: 12
quiz:
  - q: "What is the 75th percentile?"
    kind: single
    options: ["75% of the maximum", "The value below which 75% of the data lies", "The mean of the top 75%"]
    correct: [1]
    explain: "Percentiles split sorted data: 75% of values are at or below the 75th percentile."
  - q: "What does a correlation coefficient of -0.9 mean?"
    kind: single
    options: ["No relationship", "A strong relationship where one goes up as the other goes down", "A weak positive relationship"]
    correct: [1]
    explain: "Values near -1 mean a strong negative linear relationship."
  - q: "With the IQR rule, which values are outliers?"
    kind: single
    options: ["Values outside Q1 - 1.5*IQR to Q3 + 1.5*IQR", "The top and bottom 5%", "Values above the mean"]
    correct: [0]
    explain: "IQR = Q3 - Q1; points beyond 1.5 IQR from the quartiles are flagged."
  - q: "What does np.histogram return?"
    kind: single
    options: ["A chart", "The counts per bin and the bin edges", "The sorted data"]
    correct: [1]
    explain: "It counts values per range; plotting is a separate step."
  - q: "Why might the median be better than the mean for incomes?"
    kind: single
    options: ["It is faster", "A few very large values pull the mean up but barely move the median", "The mean cannot be computed"]
    correct: [1]
    explain: "The median is robust to outliers."
---
Before building models or charts, analysts describe their data: where is the middle, how spread out is it, are there unusual values, and do two measurements move together? NumPy has fast functions for all of these. This page goes beyond the basic aggregations to percentiles, outlier detection, histograms, correlation and weighted or moving averages: the statistical toolkit behind Pandas' `describe()` and most data reports.

The examples use the monthly spending of 15 customers:

```python
import numpy as np

spend = np.array([42, 55, 38, 61, 47, 52, 300, 49, 58, 44, 51, 39, 63, 46, 50])
print("mean:", spend.mean().round(2))
print("median:", np.median(spend))
print("std:", spend.std(ddof=1).round(2))
```

```text
mean: 66.33
median: 50.0
std: 65.07
```

One customer spent 300, far more than everyone else. That single value pulls the mean up to about 66, while the median stays at 50, which describes a typical customer much better. When data has extreme values, report the median.

## Percentiles and quartiles

A **percentile** is the value below which a given percentage of the data lies. The 50th percentile is the median; the 25th and 75th are the **quartiles** Q1 and Q3:

```python
import numpy as np

spend = np.array([42, 55, 38, 61, 47, 52, 300, 49, 58, 44, 51, 39, 63, 46, 50])
q1, median, q3 = np.percentile(spend, [25, 50, 75])
print("Q1:", q1, "median:", median, "Q3:", q3)
print("IQR:", q3 - q1)
print("90th percentile:", np.percentile(spend, 90))
print("same with quantile:", np.quantile(spend, 0.9))
```

```text
Q1: 45.0 median: 50.0 Q3: 56.5
IQR: 11.5
90th percentile: 62.2
same with quantile: 62.2
```

The middle half of customers spend between 45 and 56.5: the **interquartile range** (IQR) of 11.5. `np.quantile` does the same with fractions (0.9) instead of percentages (90).

### A five-number summary

```python
import numpy as np

def describe(values):
    q = np.percentile(values, [0, 25, 50, 75, 100])
    names = ["min", "Q1", "median", "Q3", "max"]
    return dict(zip(names, q.round(2).tolist()))

spend = np.array([42, 55, 38, 61, 47, 52, 300, 49, 58, 44, 51, 39, 63, 46, 50])
print(describe(spend))
```

```text
{'min': 38.0, 'Q1': 45.0, 'median': 50.0, 'Q3': 56.5, 'max': 300.0}
```

These five numbers are exactly what a box plot draws.

## Finding outliers

### The IQR rule

A common rule flags values more than 1.5 IQRs below Q1 or above Q3:

```python
import numpy as np

spend = np.array([42, 55, 38, 61, 47, 52, 300, 49, 58, 44, 51, 39, 63, 46, 50])
q1, q3 = np.percentile(spend, [25, 75])
iqr = q3 - q1
low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr
outliers = (spend < low) | (spend > high)
print("fences:", low, high)
print("outliers:", spend[outliers], "at", np.flatnonzero(outliers))
print("mean without them:", spend[~outliers].mean().round(2))
```

```text
fences: 27.75 73.75
outliers: [300] at [6]
mean without them: 49.64
```

### z-scores

A **z-score** says how many standard deviations a value is from the mean. Values beyond about 3 (or 2 for small datasets) are unusual:

```python
import numpy as np

spend = np.array([42, 55, 38, 61, 47, 52, 300, 49, 58, 44, 51, 39, 63, 46, 50])
z = (spend - spend.mean()) / spend.std()
print(z.round(2))
print("unusual:", spend[np.abs(z) > 2])
```

```text
[-0.39 -0.18 -0.45 -0.08 -0.31 -0.23  3.72 -0.28 -0.13 -0.36 -0.24 -0.43
 -0.05 -0.32 -0.26]
unusual: [300]
```

The 300 has a z-score of about 3.7. Note that the outlier itself inflates the mean and standard deviation, which makes z-scores less sensitive; the IQR rule, based on quartiles, is more robust.

An outlier is not automatically an error. It might be a typo, or your best customer. Investigate before removing it.

## Histograms: counting values in ranges

`np.histogram` counts how many values fall into each range (bin). It returns the counts and the bin edges, ready for a chart or a text table:

```python
import numpy as np

rng = np.random.default_rng(seed=1)
times = rng.normal(loc=30, scale=6, size=200).round(1)
counts, edges = np.histogram(times, bins=[0, 20, 25, 30, 35, 40, 60])
for count, lo, hi in zip(counts, edges[:-1], edges[1:]):
    print(f"{lo:>4.0f}-{hi:<4.0f} {'#' * (count // 4)} {count}")
```

```text
   0-20   # 6
  20-25   ######## 35
  25-30   ############## 57
  30-35   ################# 71
  35-40   ###### 25
  40-60   # 6
```

With `bins` as a number, NumPy chooses equal-width bins between the minimum and maximum; with a list, you choose the edges. The text bars show the familiar bell shape of normally distributed lesson times.

## Correlation: do two things move together?

The **correlation coefficient** (Pearson's r) ranges from -1 to 1: near 1 means both rise together, near -1 means one falls as the other rises, near 0 means no linear relationship:

```python
import numpy as np

hours = np.array([2, 4, 5, 7, 8, 10, 12])
score = np.array([50, 58, 61, 70, 72, 81, 85])
absences = np.array([9, 7, 8, 4, 3, 2, 1])
shoe_size = np.array([40, 43, 38, 41, 44, 39, 42])
print("hours-score:", np.corrcoef(hours, score)[0, 1].round(3))
print("absences-score:", np.corrcoef(absences, score)[0, 1].round(3))
print("shoe size-score:", np.corrcoef(shoe_size, score)[0, 1].round(3))
```

```text
hours-score: 0.996
absences-score: -0.972
shoe size-score: 0.135
```

`np.corrcoef` returns a **matrix** of correlations between every pair of inputs; `[0, 1]` picks the pair you want. With several variables, look at the whole matrix:

```python
import numpy as np

hours = np.array([2, 4, 5, 7, 8, 10, 12])
score = np.array([50, 58, 61, 70, 72, 81, 85])
absences = np.array([9, 7, 8, 4, 3, 2, 1])
print(np.corrcoef([hours, score, absences]).round(2))
```

```text
[[ 1.    1.   -0.96]
 [ 1.    1.   -0.97]
 [-0.96 -0.97  1.  ]]
```

Remember: correlation is not causation. A strong correlation shows that two things move together, not that one causes the other.

## Weighted averages

When some values count more than others, use `np.average` with weights:

```python
import numpy as np

prices = np.array([2.0, 2.5, 3.0])
units_sold = np.array([100, 50, 10])
print("simple mean price:", prices.mean().round(3))
print("average price paid:", np.average(prices, weights=units_sold).round(3))
grades = np.array([72, 85, 90])
print("course grade:", np.average(grades, weights=[0.2, 0.3, 0.5]).round(2))
```

```text
simple mean price: 2.5
average price paid: 2.219
course grade: 84.9
```

The average price **paid** is lower than the simple mean because most units sold at the cheapest price.

## Moving averages

A moving average smooths a noisy series by averaging each value with its neighbours. `np.convolve` with a window of equal weights computes it:

```python
import numpy as np

daily = np.array([120, 135, 98, 160, 150, 210, 230, 125, 140, 105, 165, 158])
window = 3
moving = np.convolve(daily, np.ones(window) / window, mode="valid")
print(moving.round(1))
print(len(daily), "->", len(moving), "values")
```

```text
[117.7 131.  136.  173.3 196.7 188.3 165.  123.3 136.7 142.7]
12 -> 10 values
```

`mode="valid"` keeps only positions where the full window fits, so the result is shorter by `window - 1`. For data in tables, Pandas' `rolling()` is more convenient (Pandas time series page).

## Standardising and comparing groups

Z-scores also let you compare values from different scales, such as a maths test out of 50 and an English test out of 100:

```python
import numpy as np

maths = np.array([30, 42, 35, 48, 25])
english = np.array([65, 70, 88, 72, 60])
z_maths = (maths - maths.mean()) / maths.std()
z_english = (english - english.mean()) / english.std()
print("student 3, maths z:", z_maths[2].round(2), "english z:", z_english[2].round(2))
print("best overall: index", np.argmax(z_maths + z_english))
```

```text
student 3, maths z: -0.12 english z: 1.8
best overall: index 2
```

Student 3 (index 2) is about average in maths but well above average in English, compared with classmates.

## Common mistakes

- **Reporting the mean of skewed data** without the median.
- **Removing outliers automatically** without checking what they are.
- **Reading correlation as causation.**
- **Forgetting `ddof=1`** when your data is a sample.
- **Treating `np.histogram` as a chart**: it only counts; plotting is separate.

## Summary

- `np.percentile` and `np.quantile` give quartiles and other cut points; the median is robust to outliers.
- Find outliers with the IQR rule (robust) or z-scores (simple).
- `np.histogram` counts values per bin; `np.corrcoef` measures linear relationships.
- `np.average(values, weights=...)` computes weighted averages.
- `np.convolve` with equal weights gives a moving average; z-scores compare values on different scales.
