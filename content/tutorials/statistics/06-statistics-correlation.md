---
title: Correlation and simple regression
summary: How two numeric variables move together, covariance and correlation, why correlation is not causation, and fitting a straight line to make predictions.
chapter: Relationships
minutes: 12
quiz:
  - q: "A correlation of -0.9 between price and units sold means..."
    kind: single
    options: ["Higher prices go with clearly fewer units sold", "Price has no link to units sold", "Higher prices cause more sales"]
    correct: [0]
    explain: "A value near -1 is a strong negative linear relationship: as one goes up, the other tends to go down."
  - q: "Ice cream sales and swimming accidents are strongly correlated. What is the most likely explanation?"
    kind: single
    options: ["Ice cream causes accidents", "Accidents cause ice cream sales", "Hot weather increases both"]
    correct: [2]
    explain: "A third variable (temperature) drives both. Correlation alone never proves causation."
  - q: "A line is y = 3x + 10. What does the slope 3 mean?"
    kind: single
    options: ["y goes up by 3 for each extra 1 in x", "y is 3 when x is 0", "The line passes through 3"]
    correct: [0]
    explain: "The slope is the change in y per one unit of x. The intercept (10) is the value of y when x is 0."
  - q: "Which can a correlation of almost 0 still hide?"
    kind: single
    options: ["A strong curved relationship", "Nothing, 0 means no relationship of any kind", "A strong straight-line relationship"]
    correct: [0]
    explain: "Correlation measures straight-line relationships only. A U-shaped relationship can have correlation near 0."
---
So far we have described one variable at a time. Data science questions are often about **two** variables: do customers who visit more often spend more? Does advertising budget go with sales? Does a higher price mean fewer sales? This page shows how to measure how two numeric variables move together, how to fit a straight line through them to make predictions, and the classic warning that **correlation is not causation**.

## Looking at pairs of values

Start with data in pairs. Here are monthly advertising spend and sales (both in thousands):

```python
import pandas as pd

df = pd.DataFrame({
    "ads":   [1, 2, 3, 4, 5, 6, 7, 8],
    "sales": [14, 19, 21, 27, 28, 35, 37, 41],
})
print(df.T)
```

```text
        0   1   2   3   4   5   6   7
ads     1   2   3   4   5   6   7   8
sales  14  19  21  27  28  35  37  41
```

As `ads` goes up, `sales` goes up too. In the visualization course you would draw this as a **scatter plot**, one dot per pair. Here we measure the relationship with numbers.

## Covariance

**Covariance** measures whether two variables move in the same direction. For each pair, multiply "how far x is from its mean" by "how far y is from its mean", then average:

- both above their means, or both below: positive product,
- one above and one below: negative product.

```python
import statistics

ads = [1, 2, 3, 4, 5, 6, 7, 8]
sales = [14, 19, 21, 27, 28, 35, 37, 41]
print(statistics.covariance(ads, sales))
```

```text
23.0
```

A positive covariance means they tend to rise together. The size, however, depends on the units: measure sales in dollars instead of thousands and the covariance becomes 1,000 times bigger. That makes covariance hard to interpret on its own.

## Correlation

The **correlation coefficient** (Pearson's *r*) fixes the units problem by dividing the covariance by both standard deviations. The result is always between -1 and +1:

- **+1**: a perfect straight line going up,
- **0**: no straight-line relationship,
- **-1**: a perfect straight line going down.

```python
import statistics
import pandas as pd

ads = [1, 2, 3, 4, 5, 6, 7, 8]
sales = [14, 19, 21, 27, 28, 35, 37, 41]
print(round(statistics.correlation(ads, sales), 3))

df = pd.DataFrame({"ads": ads, "sales": sales, "returns": [9, 8, 8, 6, 6, 4, 3, 2]})
print(df.corr().round(2))
```

```text
0.993
          ads  sales  returns
ads      1.00   0.99    -0.98
sales    0.99   1.00    -0.99
returns -0.98  -0.99     1.00
```

`DataFrame.corr()` gives a **correlation matrix**: every column against every other. The diagonal is always 1 (a column is perfectly correlated with itself). Returns go down as ads go up, so their correlation is strongly negative.

As a rough guide, |r| above 0.7 is a strong relationship, 0.3 to 0.7 moderate, and below 0.3 weak. The context matters more than the label, though.

## Correlation only sees straight lines

Correlation measures **linear** relationships. A perfect curved relationship can have a correlation near zero:

```python
import statistics

x = [-3, -2, -1, 0, 1, 2, 3]
y = [v * v for v in x]
print(y)
print(round(statistics.correlation(x, y), 3))
```

```text
[9, 4, 1, 0, 1, 4, 9]
0.0
```

`y` is completely determined by `x`, yet the correlation is 0, because the relationship is a U shape, not a line. Always look at a scatter plot before trusting a correlation.

## Correlation is not causation

A strong correlation does **not** prove that one variable causes the other. Common explanations for a correlation:

- **A third variable (a confounder) drives both.** Ice cream sales and swimming accidents rise together because of hot weather.
- **Reverse causation.** Cities with more police may have more crime, because crime leads to hiring police, not the other way round.
- **Coincidence.** Search enough pairs of variables and some will line up by chance.

To show causation you need an experiment, such as an A/B test where a random half of users see the change, or careful methods that control for confounders.

## Fitting a straight line

**Simple linear regression** finds the straight line `y = slope × x + intercept` that fits the points best, in the sense that the squared vertical distances between points and line are as small as possible (*least squares*).

```python
import statistics

ads = [1, 2, 3, 4, 5, 6, 7, 8]
sales = [14, 19, 21, 27, 28, 35, 37, 41]
fit = statistics.linear_regression(ads, sales)
print("slope", round(fit.slope, 3), "intercept", round(fit.intercept, 3))

for budget in (5, 10):
    print(budget, "->", round(fit.slope * budget + fit.intercept, 1))
```

```text
slope 3.833 intercept 10.5
5 -> 29.7
10 -> 48.8
```

Read the slope as "each extra 1,000 spent on ads goes with about 3,800 more in sales". The intercept is the predicted sales with zero advertising.

Predicting for a budget of 10 is **extrapolation**: it goes beyond the data (which stops at 8). The straight line may not continue forever, since markets saturate, so treat such predictions with care.

## How good is the line? Residuals and R²

A **residual** is the difference between an actual value and the line's prediction. **R²** (R-squared) is the share of the variation in y that the line explains, from 0 (useless) to 1 (perfect). For simple regression, R² is just r squared.

```python
import numpy as np

ads = np.array([1, 2, 3, 4, 5, 6, 7, 8])
sales = np.array([14, 19, 21, 27, 28, 35, 37, 41])
slope, intercept = np.polyfit(ads, sales, 1)
predicted = slope * ads + intercept
residuals = sales - predicted
r2 = 1 - np.sum(residuals ** 2) / np.sum((sales - sales.mean()) ** 2)
print("residuals", np.round(residuals, 2))
print("R² =", round(r2, 3))
```

```text
residuals [-0.33  0.83 -1.    1.17 -1.67  1.5  -0.33 -0.17]
R² = 0.987
```

`np.polyfit(x, y, 1)` fits a degree-1 polynomial, a straight line. Residuals that look random and small mean the line is a good description. A pattern in the residuals (for example, all positive at both ends) suggests a curve would fit better. In the machine-learning course you will fit lines with many input variables at once.

## Common mistakes

- **Claiming causation from correlation.** Say "is associated with", not "causes", unless you ran an experiment.
- **Trusting r without a picture.** Curves, outliers and separate groups can all make r misleading.
- **Extrapolating far beyond the data.**
- **Letting one outlier drive the line.** A single extreme point can change the slope a lot; check the fit with and without it.

## Summary

- Covariance shows whether two variables move together, but depends on units.
- Correlation (r) is between -1 and +1 and measures straight-line relationships only.
- Correlation is not causation: confounders, reverse causation and chance can all create it.
- Linear regression fits `y = slope × x + intercept` by least squares; the slope is the change in y per unit of x.
- Residuals and R² tell you how well the line fits.
