---
title: Statistics introduction
summary: What statistics is, why every data scientist needs it, the kinds of data you will meet, and your first summary numbers in Python.
chapter: Getting started
minutes: 10
quiz:
  - q: "A survey asks 500 people out of a city of 2 million. What are the 500 people called?"
    kind: single
    options: ["The population", "A sample", "A variable"]
    correct: [1]
    explain: "The population is everyone you want to learn about; the sample is the smaller group you actually measured."
  - q: "Which of these are numeric (quantitative) data?"
    kind: multiple
    options: ["Height in centimetres", "Favourite colour", "Number of orders", "Country"]
    correct: [0, 2]
    explain: "Height and order counts are numbers you can do maths with. Colour and country are categories."
  - q: "Which Python module ships with Python and has mean, median and stdev?"
    kind: single
    options: ["math", "statistics", "random"]
    correct: [1]
    explain: "The statistics module is part of the standard library, so it needs no installation."
  - q: "What is the difference between descriptive and inferential statistics?"
    kind: single
    options: ["Descriptive summarises the data you have; inferential draws conclusions about a bigger group", "Descriptive uses charts; inferential uses tables", "There is no difference"]
    correct: [0]
    explain: "Descriptive statistics describe your data. Inferential statistics use a sample to say something about the whole population, with a measure of uncertainty."
---
**Statistics** is the science of learning from data. A list of a thousand numbers tells you almost nothing when you look at it; a few well-chosen summary numbers, such as "the typical order is 42 dollars and most orders are between 30 and 55", tell you a lot. Statistics gives you those summaries, tells you how much to trust them, and helps you decide whether a difference you see is real or just luck.

Every part of data science leans on statistics. Cleaning data means spotting values that are "too far" from the rest. Dashboards show averages and spreads. A/B tests decide whether a new website design really sells more. Machine-learning models are trained and judged with statistical ideas. This course teaches the statistics you will actually use, with Python doing the arithmetic, so you can focus on what the numbers mean.

## Descriptive and inferential statistics

There are two big jobs in statistics:

- **Descriptive statistics** summarise the data you have: averages, spreads, counts, charts. "Our 1,200 customers spent 52 dollars on average last month."
- **Inferential statistics** use the data you have to draw conclusions about something bigger, together with a measure of uncertainty. "Based on 500 survey answers, between 61% and 69% of all our customers are happy."

The first half of this course is mostly descriptive, the second half mostly inferential.

## Populations and samples

The **population** is the whole group you care about: every customer, every product, every day of the year. Usually you cannot measure all of it, so you measure a **sample**, a smaller group taken from the population.

A good sample looks like the population. If you only survey customers who came to your shop on a Sunday morning, your sample may not represent customers who shop online at night. Much of statistics is about how far a sample's numbers can be from the population's numbers.

## Kinds of data

Each column of a table is a **variable**. Variables come in two main kinds:

- **Numeric (quantitative):** numbers you can do maths with, such as age, price or number of visits.
  - *Discrete* numbers are counts: 0, 1, 2 orders.
  - *Continuous* numbers can take any value in a range: 1.73 metres, 20.5 degrees.
- **Categorical (qualitative):** labels, such as country, colour or payment method.
  - *Ordinal* categories have a natural order: small, medium, large; or a 1 to 5 star rating.
  - *Nominal* categories have no order: red, green, blue.

The kind of variable decides which summaries make sense. An average age is useful; an "average country" is meaningless, but the most common country is not.

## Your first summary numbers

Python's built-in `statistics` module has the most common summaries. Here are the minutes ten people spent on a website:

```python
import statistics

minutes = [12, 7, 3, 15, 9, 7, 22, 5, 7, 13]

print("count:  ", len(minutes))
print("total:  ", sum(minutes))
print("mean:   ", statistics.mean(minutes))
print("median: ", statistics.median(minutes))
print("mode:   ", statistics.mode(minutes))
print("min/max:", min(minutes), max(minutes))
```

```text
count:   10
total:   100
mean:    10
median:  8.0
mode:    7
min/max: 3 22
```

- The **mean** is the ordinary average: the total divided by the count.
- The **median** is the middle value after sorting.
- The **mode** is the most common value.

The next page explains when each one is the right choice.

## Counting categories

For categorical data, the main summary is a count of each category. `collections.Counter` does it in one line:

```python
from collections import Counter

payments = ["card", "cash", "card", "card", "wallet", "cash", "card"]
counts = Counter(payments)
print(counts.most_common())

total = len(payments)
for method, n in counts.most_common():
    print(f"{method:<7} {n}  {n / total:.0%}")
```

```text
[('card', 4), ('cash', 2), ('wallet', 1)]
card    4  57%
cash    2  29%
wallet  1  14%
```

Showing the share as a percentage often makes counts easier to compare, especially when groups have different sizes.

## Statistics with NumPy and Pandas

The `statistics` module is perfect for small lists. For real datasets you will usually use NumPy or Pandas, which do the same calculations much faster on large arrays and tables:

```python
import numpy as np
import pandas as pd

minutes = np.array([12, 7, 3, 15, 9, 7, 22, 5, 7, 13])
print(minutes.mean(), np.median(minutes))

visits = pd.DataFrame({"minutes": minutes, "device": ["phone", "laptop"] * 5})
print(visits["minutes"].describe())
```

```text
10.0 8.0
count    10.000000
mean     10.000000
std       5.617433
min       3.000000
25%       7.000000
50%       8.000000
75%      12.750000
max      22.000000
Name: minutes, dtype: float64
```

`describe()` prints several summaries at once. By the end of this course you will understand every line of it: count, mean, std (standard deviation), min, the quartiles 25%, 50% and 75%, and max.

## Common mistakes

- **Summarising categories with maths.** Averaging codes such as "1 = card, 2 = cash" gives a number that means nothing.
- **Trusting a tiny or biased sample.** Ten answers from your friends do not describe all your customers.
- **Looking at one number only.** A mean without any idea of the spread hides most of the story.
- **Forgetting missing values.** A blank is not a zero. Pandas skips missing values in its summaries; plain Python will fail or, worse, count them wrongly if you replaced them with 0.

## Summary

- Statistics turns raw data into summaries you can understand and trust.
- Descriptive statistics summarise your data; inferential statistics reach conclusions about a population from a sample.
- Variables are numeric (discrete or continuous) or categorical (ordinal or nominal).
- The `statistics` module covers small lists; NumPy and Pandas handle real datasets.
