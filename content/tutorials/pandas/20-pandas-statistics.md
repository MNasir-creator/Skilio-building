---
title: Descriptive statistics
summary: Summarise data with sum, mean, median, quantiles, standard deviation, counts, cumulative values, percentage change and correlation.
chapter: Analysis
minutes: 11
quiz:
  - q: "Why is the median often better than the mean for salaries?"
    kind: single
    options: ["It is faster", "A few very large values pull the mean up, but not the median", "The median ignores missing values"]
    correct: [1]
    explain: "The median is the middle value, so extreme values affect it much less."
  - q: "What does `df[\"x\"].quantile(0.9)` return?"
    kind: single
    options: ["The 9th value", "The value below which 90% of the data falls", "90% of the mean"]
    correct: [1]
    explain: "quantile(0.9) is the 90th percentile."
  - q: "What does `cumsum()` give for [10, 20, 30]?"
    kind: single
    options: ["[10, 20, 30]", "[10, 30, 60]", "60"]
    correct: [1]
    explain: "A cumulative sum adds up the values so far: a running total."
  - q: "What does `pct_change()` measure?"
    kind: single
    options: ["The share of the total", "The change from the previous value, as a fraction", "The percentile"]
    correct: [1]
    explain: "pct_change gives (new - old) / old for each step."
  - q: "A correlation of -0.9 between price and units sold means..."
    kind: single
    options: ["No relationship", "When price is higher, units tend to be much lower", "Price causes units"]
    correct: [1]
    explain: "Strong negative correlation means they move in opposite directions; correlation alone does not prove cause."
---
Before building charts or models, analysts **describe** their data with numbers: how much in total, what is typical, how spread out, how things change over time and which measures move together. Pandas has a method for each of these questions, and they all work the same way on a Series (one column) or a whole DataFrame (every column at once). This page covers the statistics you will use in almost every analysis, and how to read them sensibly.

The examples use a month of daily sales:

```python
import pandas as pd

daily = pd.DataFrame({
    "day": pd.date_range("2026-12-01", periods=10, freq="D"),
    "visitors": [120, 135, 128, 160, 410, 150, 142, 138, 155, 149],
    "orders": [12, 15, 13, 18, 30, 16, 14, 13, 17, 15],
    "revenue": [1500, 1880, 1610, 2300, 4100, 2050, 1720, 1650, 2150, 1900],
})
print(daily.head())
```

```text
         day  visitors  orders  revenue
0 2026-12-01       120      12     1500
1 2026-12-02       135      15     1880
2 2026-12-03       128      13     1610
3 2026-12-04       160      18     2300
4 2026-12-05       410      30     4100
```

## Totals and averages

```python
import pandas as pd

daily = pd.DataFrame({
    "visitors": [120, 135, 128, 160, 410, 150, 142, 138, 155, 149],
    "revenue": [1500, 1880, 1610, 2300, 4100, 2050, 1720, 1650, 2150, 1900],
})
print("total revenue:", daily["revenue"].sum())
print("mean visitors:", daily["visitors"].mean())
print("median visitors:", daily["visitors"].median())
print(daily.mean().round(1))
```

```text
total revenue: 20860
mean visitors: 168.7
median visitors: 145.5
visitors     168.7
revenue     2086.0
dtype: float64
```

Calling a statistic on the whole DataFrame gives one result per column.

### Mean or median?

The **mean** is the ordinary average. The **median** is the middle value when the data is sorted. Here one unusual day (410 visitors, perhaps a promotion) pulls the mean well above a typical day, while the median stays representative. When data has extreme values (salaries, house prices, delivery times), report the median, or both.

## Spread: min, max, quantiles, standard deviation

```python
import pandas as pd

visitors = pd.Series([120, 135, 128, 160, 410, 150, 142, 138, 155, 149])
print(visitors.min(), visitors.max(), visitors.max() - visitors.min())
print(visitors.quantile([0.25, 0.5, 0.75]).tolist())
print(round(visitors.std(), 1))
iqr = visitors.quantile(0.75) - visitors.quantile(0.25)
print("IQR:", iqr)
```

```text
120 410 290
[135.75, 145.5, 153.75]
85.7
IQR: 18.0
```

- **Quantiles** split the sorted data: 25% of values are below the first quartile, 75% below the third.
- The **standard deviation** measures how far values typically are from the mean.
- The **interquartile range** (IQR) is the spread of the middle half of the data and, like the median, ignores extremes.

### Spotting outliers

A common rule flags values more than 1.5 IQRs beyond the quartiles:

```python
import pandas as pd

visitors = pd.Series([120, 135, 128, 160, 410, 150, 142, 138, 155, 149])
q1, q3 = visitors.quantile([0.25, 0.75])
iqr = q3 - q1
outliers = visitors[(visitors < q1 - 1.5 * iqr) | (visitors > q3 + 1.5 * iqr)]
print(outliers)
```

```text
4    410
dtype: int64
```

An outlier is not automatically an error; it is a value worth explaining before you trust an average.

## Counting

```python
import pandas as pd

df = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", None, "Lahore"],
    "rating": [5, 4, 5, 3, 4, 2],
})
print(df.count().to_dict())
print(df["city"].nunique())
print(df["rating"].value_counts().sort_index())
print(df["rating"].mode().tolist())
```

```text
{'city': 5, 'rating': 6}
3
rating
2    1
3    1
4    2
5    2
Name: count, dtype: int64
[4, 5]
```

`count` counts non-missing values, `nunique` distinct values, `value_counts` each value, and `mode` the most common value(s).

## Running totals and changes over time

For data in time order, these methods describe how values develop:

```python
import pandas as pd

revenue = pd.Series([1500, 1880, 1610, 2300], index=["Mon", "Tue", "Wed", "Thu"])
report = pd.DataFrame({
    "revenue": revenue,
    "running_total": revenue.cumsum(),
    "change": revenue.diff(),
    "pct_change": (revenue.pct_change() * 100).round(1),
    "best_so_far": revenue.cummax(),
})
print(report)
```

```text
     revenue  running_total  change  pct_change  best_so_far
Mon     1500           1500     NaN         NaN         1500
Tue     1880           3380   380.0        25.3         1880
Wed     1610           4990  -270.0       -14.4         1880
Thu     2300           7290   690.0        42.9         2300
```

- `cumsum` is a running total; `cummax` and `cummin` track the record so far.
- `diff` is the change from the previous row; `pct_change` the change as a fraction.
- The first row has no previous value, so it is `NaN`.

## Shares of a total

Dividing by the sum gives each value's share, a common way to compare categories:

```python
import pandas as pd

by_city = pd.Series({"Lahore": 5400, "Karachi": 3100, "Multan": 1500})
share = (by_city / by_city.sum() * 100).round(1)
print(share)
print(share.sum())
```

```text
Lahore     54.0
Karachi    31.0
Multan     15.0
dtype: float64
100.0
```

## Correlation

`corr` measures how strongly two numeric columns move together, from -1 (perfectly opposite) through 0 (no straight-line relationship) to 1 (perfectly together):

```python
import pandas as pd

daily = pd.DataFrame({
    "visitors": [120, 135, 128, 160, 410, 150, 142, 138, 155, 149],
    "orders": [12, 15, 13, 18, 30, 16, 14, 13, 17, 15],
    "revenue": [1500, 1880, 1610, 2300, 4100, 2050, 1720, 1650, 2150, 1900],
})
print(daily.corr().round(2))
print(round(daily["orders"].corr(daily["revenue"]), 2))
```

```text
          visitors  orders  revenue
visitors      1.00    0.97     0.98
orders        0.97    1.00     1.00
revenue       0.98    1.00     1.00
1.0
```

Orders and revenue are strongly related, as you would expect. Two cautions: correlation only detects **straight-line** relationships, and it never proves that one thing **causes** another.

## Statistics across rows

Most methods take `axis=1` to calculate across each row instead of down each column:

```python
import pandas as pd

marks = pd.DataFrame(
    {"python": [88, 72, 95], "sql": [75, 90, 60], "excel": [80, 85, 70]},
    index=["Amina", "Bilal", "Chen"],
)
marks["average"] = marks.mean(axis=1).round(1)
marks["best_subject"] = marks[["python", "sql", "excel"]].idxmax(axis=1)
print(marks)
```

```text
       python  sql  excel  average best_subject
Amina      88   75     80     81.0       python
Bilal      72   90     85     82.3          sql
Chen       95   60     70     75.0       python
```

## agg: several statistics at once

`agg` applies a list of statistics in one call, producing a compact summary table:

```python
import pandas as pd

daily = pd.DataFrame({
    "visitors": [120, 135, 128, 160, 410, 150, 142, 138, 155, 149],
    "revenue": [1500, 1880, 1610, 2300, 4100, 2050, 1720, 1650, 2150, 1900],
})
print(daily.agg(["sum", "mean", "median", "max"]).round(1))
```

```text
        visitors  revenue
sum       1687.0  20860.0
mean       168.7   2086.0
median     145.5   1890.0
max        410.0   4100.0
```

The grouping pages use the same `agg` idea per group.

## Common mistakes

- **Reporting only the mean** for skewed data. Check the median and look for outliers.
- **Forgetting that statistics skip missing values**, so a mean may be based on fewer rows than you think. Check `count()`.
- **Reading correlation as cause and effect.**
- **Using `pct_change` on unsorted data**: sort by date first.

## Summary

- `sum`, `mean`, `median`, `min`, `max` describe totals and typical values; the median resists outliers.
- `quantile`, `std` and the IQR describe spread; the 1.5 × IQR rule flags outliers.
- `count`, `nunique`, `value_counts` and `mode` count values.
- `cumsum`, `cummax`, `diff` and `pct_change` describe changes over time.
- `corr` measures how columns move together; `axis=1` works across rows; `agg` combines several statistics.
