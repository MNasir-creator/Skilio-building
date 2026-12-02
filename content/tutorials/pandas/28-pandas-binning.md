---
title: Binning and categories - cut and qcut
summary: Turn numbers into groups such as age bands, price ranges and grades with cut and qcut, use ordered categories, and build simple segments for analysis.
chapter: Analysis
minutes: 11
quiz:
  - q: "What is the difference between cut and qcut?"
    kind: single
    options: ["None", "cut uses the edges you choose; qcut makes groups with (about) equal numbers of rows", "qcut only works on text"]
    correct: [1]
    explain: "cut: fixed ranges such as 0-18, 18-30. qcut: quantiles, such as four groups of equal size."
  - q: "With `bins=[0, 50, 100]`, which bin does the value 50 go into by default?"
    kind: single
    options: ["(0, 50]", "(50, 100]", "Neither"]
    correct: [0]
    explain: "Bins include their right edge by default; right=False switches that."
  - q: "What happens to a value outside all the bins?"
    kind: single
    options: ["It goes into the nearest bin", "It becomes NaN", "An error"]
    correct: [1]
    explain: "Use edges that cover all values, for example float(\"inf\") as the last edge."
  - q: "Why are the results of cut a Categorical with an order?"
    kind: single
    options: ["To save memory and keep bins in logical order when sorting and grouping", "Because numbers are not allowed", "It is random"]
    correct: [0]
    explain: "Ordered categories sort as low < medium < high instead of alphabetically."
  - q: "Which call gives four groups with the same number of customers?"
    kind: single
    options: ["pd.cut(spend, 4)", "pd.qcut(spend, 4)", "spend.groupby(4)"]
    correct: [1]
    explain: "qcut with 4 creates quartiles."
---
Numbers are precise, but people think in groups: "children, adults and seniors", "cheap, mid-range and premium", "grades A to F", "top 25% of customers". Turning a numeric column into groups like these is called **binning**. It makes summaries easier to read, lets you compare segments, and is a common step before building reports and charts. Pandas has two tools: `pd.cut` for ranges you choose, and `pd.qcut` for groups of equal size.

## cut: ranges you choose

Give `cut` the values and the **edges** of the bins:

```python
import pandas as pd

ages = pd.Series([15, 22, 37, 45, 61, 70, 29, 18])
groups = pd.cut(ages, bins=[0, 18, 30, 50, 120])
print(pd.DataFrame({"age": ages, "group": groups}))
```

```text
   age      group
0   15    (0, 18]
1   22   (18, 30]
2   37   (30, 50]
3   45   (30, 50]
4   61  (50, 120]
5   70  (50, 120]
6   29   (18, 30]
7   18    (0, 18]
```

Each label like `(18, 30]` is an **interval**: the round bracket means "not including" and the square bracket means "including". So `(18, 30]` is "more than 18, up to and including 30", and age 18 falls into `(0, 18]`.

### Readable labels

Intervals are exact but not friendly. `labels` gives each bin a name (one label per bin, so one fewer than the edges):

```python
import pandas as pd

ages = pd.Series([15, 22, 37, 45, 61, 70, 29, 18])
bands = pd.cut(ages, bins=[0, 17, 29, 49, 120], labels=["under 18", "18-29", "30-49", "50+"])
print(bands.tolist())
print(bands.value_counts(sort=False))
```

```text
['under 18', '18-29', '30-49', '30-49', '50+', '50+', '18-29', '18-29']
under 18    1
18-29       3
30-49       2
50+         2
Name: count, dtype: int64
```

The edges were chosen so the labels are honest: `(17, 29]` contains ages 18 to 29 for whole-number ages.

### Including the left edge instead

Sometimes the natural rule is "from this value up to, but not including, the next", for example grade boundaries where 50 is already a pass. `right=False` flips the brackets:

```python
import pandas as pd

scores = pd.Series([49, 50, 64, 65, 79, 80, 100])
grades = pd.cut(scores, bins=[0, 50, 65, 80, 101], labels=["F", "C", "B", "A"], right=False)
print(pd.DataFrame({"score": scores, "grade": grades}))
```

```text
   score grade
0     49     F
1     50     C
2     64     C
3     65     B
4     79     B
5     80     A
6    100     A
```

Now 50 is a C and 80 is an A. The last edge is 101 so that a perfect 100 is still inside a bin.

### Values outside the bins

Any value outside the edges becomes `NaN`, which can hide data silently:

```python
import pandas as pd

prices = pd.Series([5, 25, 80, 250, -1])
print(pd.cut(prices, bins=[0, 20, 100]).tolist())
bands = pd.cut(prices, bins=[0, 20, 100, float("inf")], labels=["budget", "mid", "premium"])
print(bands.tolist())
print(bands.isna().sum(), "price(s) outside every bin")
```

```text
[Interval(0.0, 20.0, closed='right'), Interval(20.0, 100.0, closed='right'), Interval(20.0, 100.0, closed='right'), nan, nan]
['budget', 'mid', 'mid', 'premium', nan]
1 price(s) outside every bin
```

Using `float("inf")` as the last edge catches every large value. The `-1` is still outside, which is useful: a negative price is a data error you want to notice, not hide.

### Equal-width bins

Instead of edges, you can ask for a number of bins of equal width between the minimum and maximum. This is how histograms work:

```python
import pandas as pd

minutes = pd.Series([3, 8, 12, 15, 22, 27, 31, 44, 58, 60])
print(pd.cut(minutes, bins=3).value_counts(sort=False))
```

```text
(2.943, 22.0]    5
(22.0, 41.0]     2
(41.0, 60.0]     3
Name: count, dtype: int64
```

The edges are calculated for you (slightly widened so the minimum fits). Equal widths are good for exploring a distribution; for reports, round edges you choose yourself are easier to read.

## qcut: groups of equal size

`qcut` uses **quantiles**: it chooses the edges so that each group holds about the same number of rows. It answers questions like "who are our top 25% of customers?":

```python
import pandas as pd

spend = pd.Series([12, 25, 30, 45, 60, 80, 120, 150, 300, 900],
                  index=[f"c{i}" for i in range(1, 11)])
quartile = pd.qcut(spend, q=4, labels=["Q1 low", "Q2", "Q3", "Q4 top"])
print(quartile.value_counts(sort=False))
print(spend[quartile == "Q4 top"])
print(pd.qcut(spend, q=4).cat.categories)
```

```text
Q1 low    3
Q2        2
Q3        2
Q4 top    3
Name: count, dtype: int64
c8     150
c9     300
c10    900
dtype: int64
IntervalIndex([(11.999, 33.75], (33.75, 70.0], (70.0, 142.5], (142.5, 900.0]], dtype='interval[float64, right]')
```

Each quartile has two or three customers, even though the spending values are very uneven. The last line shows the edges `qcut` chose: the top quartile starts above 142.5.

`q` can also be a list of quantiles, for example `[0, 0.5, 0.9, 1]` for "bottom half, next 40%, top 10%".

### cut or qcut?

| Question | Tool |
|---|---|
| Fixed, meaningful ranges (ages, grades, price bands) | `cut` with your edges |
| Explore the distribution | `cut` with a number of bins |
| Rank into equal-sized groups (quartiles, deciles, top 10%) | `qcut` |

When many values are identical, `qcut` may not be able to make distinct edges and raises an error; `duplicates="drop"` merges those groups.

## Categories: what cut returns

The result of `cut` and `qcut` is a **categorical** column. It stores each label once and remembers that the bins have an **order**:

```python
import pandas as pd

prices = pd.Series([5, 250, 25, 80, 12])
bands = pd.cut(prices, bins=[0, 20, 100, float("inf")], labels=["budget", "mid", "premium"])
print(bands.dtype)
print(bands.cat.categories.tolist(), bands.cat.ordered)
print(bands.sort_values().tolist())
print((bands >= "mid").tolist())
```

```text
category
['budget', 'mid', 'premium'] True
['budget', 'budget', 'mid', 'mid', 'premium']
[False, True, True, True, False]
```

Sorting follows the bin order (`budget < mid < premium`), not the alphabet, and comparisons such as `>= "mid"` work.

### Making your own ordered categories

The same idea fixes columns that already contain text such as sizes or ratings, which otherwise sort alphabetically:

```python
import pandas as pd

shirts = pd.DataFrame({"size": ["M", "XL", "S", "L", "M", "S"], "sold": [5, 2, 7, 3, 4, 6]})
print(shirts.sort_values("size")["size"].tolist())
sizes = pd.CategoricalDtype(["S", "M", "L", "XL"], ordered=True)
shirts["size"] = shirts["size"].astype(sizes)
print(shirts.sort_values("size")["size"].tolist())
print(shirts.groupby("size", observed=False)["sold"].sum())
```

```text
['L', 'M', 'M', 'S', 'S', 'XL']
['S', 'S', 'M', 'M', 'L', 'XL']
size
S     13
M      9
L      3
XL     2
Name: sold, dtype: int64
```

`observed=False` makes the group results include every category, even ones with no rows, which keeps reports consistent from month to month.

## Binning in analysis

Bins shine when combined with `groupby` or `crosstab`:

```python
import pandas as pd

learners = pd.DataFrame({
    "age": [16, 19, 24, 28, 33, 41, 47, 52, 58, 63],
    "hours": [12, 30, 25, 18, 10, 14, 6, 9, 4, 7],
    "finished": [True, True, True, False, False, True, False, True, False, False],
})
learners["band"] = pd.cut(learners["age"], bins=[0, 17, 29, 49, 120],
                          labels=["under 18", "18-29", "30-49", "50+"])
summary = learners.groupby("band", observed=False).agg(
    learners=("age", "size"),
    avg_hours=("hours", "mean"),
    finish_rate=("finished", "mean"),
).round(2)
print(summary)
```

```text
          learners  avg_hours  finish_rate
band                                      
under 18         1      12.00         1.00
18-29            3      24.33         0.67
30-49            3      10.00         0.33
50+              3       6.67         0.33
```

The table shows at a glance that learners under 30 finish far more often than older ones, and the 18-29 band studies the most hours: the kind of finding that numeric ages alone would hide.

### Bins to segments with conditions

When groups depend on **several** columns, `cut` is not enough. Use `numpy.select` with a list of conditions, checked in order:

```python
import numpy as np
import pandas as pd

customers = pd.DataFrame({
    "name": ["Amina", "Bilal", "Chen", "Dara"],
    "orders": [12, 1, 6, 0],
    "spend": [640, 45, 150, 0],
})
conditions = [
    (customers["orders"] >= 10) & (customers["spend"] >= 500),
    customers["orders"] >= 5,
    customers["orders"] >= 1,
]
customers["segment"] = np.select(conditions, ["loyal", "regular", "new"], default="inactive")
print(customers)
```

```text
    name  orders  spend   segment
0  Amina      12    640     loyal
1  Bilal       1     45       new
2   Chen       6    150   regular
3   Dara       0      0  inactive
```

The first matching condition wins, so put the most specific rule first.

## Common mistakes

- **Edges that miss values**, which silently become `NaN`. Use `float("inf")` and count `isna()`.
- **Wrong edge inclusion**: decide whether 50 belongs to the lower or upper bin, and use `right=False` if needed.
- **A label count that does not match**: there must be one label fewer than edges.
- **Using `cut` when you want equal-sized groups**, or `qcut` when ranges must be meaningful.
- **Sizes or ratings sorted alphabetically**: make them ordered categories.

## Summary

- `pd.cut(values, bins=[...], labels=[...])` groups numbers into ranges you choose; `right=False` includes the left edge.
- `pd.cut(values, bins=n)` makes `n` equal-width bins for exploring.
- `pd.qcut(values, q=4)` makes groups with equal numbers of rows, such as quartiles.
- Results are ordered categories that sort and compare in bin order; build your own with `CategoricalDtype`.
- Combine bins with `groupby` to compare segments; use `np.select` for rules across several columns.
