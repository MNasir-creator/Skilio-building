---
title: Averages - mean, median and mode
summary: The three ways to describe a typical value, how outliers affect them, weighted means, and how to choose the right one.
chapter: Describing data
minutes: 11
quiz:
  - q: "Salaries in a small company are 30, 32, 35, 36 and 400 (thousand). Which average best describes a typical salary?"
    kind: single
    options: ["Mean", "Median", "Neither"]
    correct: [1]
    explain: "The single huge salary pulls the mean far up. The median (35) is not affected by it."
  - q: "What is the median of [4, 1, 9, 6]?"
    kind: single
    options: ["6", "5", "4"]
    correct: [1]
    explain: "Sorted it is [1, 4, 6, 9]. With an even count the median is the mean of the two middle values: (4 + 6) / 2 = 5."
  - q: "Which average works for categorical data such as favourite colour?"
    kind: single
    options: ["Mean", "Median", "Mode"]
    correct: [2]
    explain: "You can count which colour is most common, but you cannot add or sort colours."
  - q: "A shop sold 10 items at 2 dollars and 30 items at 6 dollars. What was the average price per item?"
    kind: single
    options: ["4 dollars", "5 dollars", "6 dollars"]
    correct: [1]
    explain: "This needs a weighted mean: (10 × 2 + 30 × 6) / 40 = 200 / 40 = 5."
---
An **average** is one number that describes a typical value in a set of data. "The average delivery takes 3 days" or "a typical flat costs 900 a month" are summaries people use every day. But there are three different averages, and choosing the wrong one can be badly misleading. This page explains the **mean**, the **median** and the **mode**, how they react to unusual values, and how to pick the right one.

## The mean

The **mean** is what most people call "the average": add up all the values and divide by how many there are.

```python
import statistics

scores = [72, 85, 90, 66, 85, 78]
print(sum(scores) / len(scores))
print(statistics.mean(scores))
print(statistics.fmean(scores))
```

```text
79.33333333333333
79.33333333333333
79.33333333333333
```

`statistics.fmean` is a faster version that always returns a float. The mean uses every value, which is its strength (it uses all the information) and its weakness (one strange value can move it a lot).

## The median

The **median** is the middle value once the data is sorted. Half the values are below it and half are above it. With an even number of values, the median is the mean of the two middle ones.

```python
import statistics

odd = [7, 1, 5, 3, 9]
even = [7, 1, 5, 3]
print(sorted(odd), statistics.median(odd))
print(sorted(even), statistics.median(even))
```

```text
[1, 3, 5, 7, 9] 5
[1, 3, 5, 7] 4.0
```

## Outliers: where mean and median disagree

An **outlier** is a value far away from the others. Watch what one outlier does to each average:

```python
import statistics

salaries = [30, 32, 35, 36, 38]
print("mean", statistics.mean(salaries), "median", statistics.median(salaries))

salaries.append(400)   # the founder's salary joins the list
print("mean", round(statistics.mean(salaries), 1), "median", statistics.median(salaries))
```

```text
mean 34.2 median 35
mean 95.2 median 35.5
```

The mean jumped from 34.2 to almost 95, a number that describes nobody in the company. The median barely moved. This is why house prices and incomes are usually reported as medians: a few very expensive houses would push the mean far above what a normal buyer pays.

A quick rule: **if the mean is much bigger than the median, a few large values are pulling it up** (the data is *skewed to the right*). If the mean is much smaller, a few small values pull it down.

## The mode

The **mode** is the most common value. It is the only average that works for categories:

```python
import statistics

sizes = ["M", "L", "M", "S", "M", "L"]
print(statistics.mode(sizes))

ratings = [5, 4, 5, 3, 4, 5, 4]
print(statistics.multimode(ratings))
```

```text
M
[5, 4]
```

Data can have more than one mode. `multimode` returns all values that share the highest count, which is safer than `mode` when there might be a tie.

For continuous numbers such as 1.7342 metres, every value may be unique, so the mode is not useful. There you look at which *range* of values is most common, using a histogram (covered on the distributions page).

## The weighted mean

Sometimes values should not count equally. If a shop sold 10 items at 2 dollars and 30 items at 6 dollars, the average price per item is not (2 + 6) / 2 = 4, because more items were sold at 6. Each price must be **weighted** by how many items were sold:

```python
import numpy as np

prices = [2, 6]
items = [10, 30]

weighted = sum(p * n for p, n in zip(prices, items)) / sum(items)
print(weighted)
print(np.average(prices, weights=items))
```

```text
5.0
5.0
```

Weighted means appear everywhere: course grades where the exam counts more than homework, average prices across stores of different sizes, or combining averages from groups of different sizes.

## Averages in Pandas

With a table, each column has its own averages, and you can compare averages between groups:

```python
import pandas as pd

orders = pd.DataFrame({
    "channel": ["web", "app", "web", "app", "web", "app"],
    "amount": [40, 55, 38, 60, 250, 52],
})
print(orders["amount"].mean(), orders["amount"].median())
print(orders.groupby("channel")["amount"].agg(["mean", "median"]))
```

```text
82.5 53.5
               mean  median
channel                    
app       55.666667    55.0
web      109.333333    40.0
```

For the web channel the mean (about 109) is far above the median (40) because of one 250 order. Reporting "web customers spend 109 on average" would mislead anyone planning prices.

## Which average should I use?

| Situation | Best choice |
| --- | --- |
| Numbers without extreme values, roughly symmetric | Mean |
| Numbers with outliers or a long tail (incomes, prices, waiting times) | Median |
| Categories, or "what is the most popular option?" | Mode |
| Values that represent groups of different sizes | Weighted mean |

When in doubt, compute both mean and median. If they are close, the data is fairly symmetric and either works. If they are far apart, report the median and look for the outliers.

## Common mistakes

- **Reporting the mean of skewed data** such as salaries or house prices.
- **Averaging averages** of groups with different sizes. Use a weighted mean, or go back to the raw data.
- **Using `mode` when there may be a tie.** Older Python versions raised an error; use `multimode` to see every mode.
- **Ignoring why an outlier exists.** It may be a typing error (an age of 999) to fix, or a real and important customer. Look before you remove it.

## Summary

- The mean adds and divides; it uses every value but is pulled by outliers.
- The median is the middle value; it resists outliers.
- The mode is the most common value; it is the only average for categories.
- Weighted means give larger groups more influence.
- Comparing the mean and the median tells you whether the data is skewed.
