---
title: Histograms, box plots and scatter plots
summary: Show the shape of one variable with histograms and box plots, compare groups side by side, and show the relationship between two variables with scatter plots.
chapter: Chart types
minutes: 12
quiz:
  - q: "Which chart shows the shape of one numeric variable, such as order values?"
    kind: single
    options: ["A histogram", "A pie chart", "A line chart"]
    correct: [0]
    explain: "A histogram counts values in ranges (bins), which shows where the data is concentrated and how it is spread."
  - q: "In a box plot, what does the box itself cover?"
    kind: single
    options: ["The middle 50% of values, from Q1 to Q3", "All values", "The mean plus and minus one standard deviation"]
    correct: [0]
    explain: "The box goes from the first to the third quartile; the line inside is the median."
  - q: "Which chart fits 'do taller people weigh more?'"
    kind: single
    options: ["A scatter plot", "A bar chart", "A histogram"]
    correct: [0]
    explain: "A scatter plot puts one variable on each axis, one dot per person, which shows the relationship."
  - q: "Thousands of overlapping dots form a solid blob in a scatter plot. What helps?"
    kind: multiple
    options: ["Making dots smaller and partly transparent (alpha)", "Drawing a hexbin or 2D histogram", "Removing the axis labels"]
    correct: [0, 1]
    explain: "Transparency shows where dots pile up, and hexbin counts dots per area."
---
Line and bar charts show totals and trends. Data scientists also need to see **distributions** (how values of one variable are spread out) and **relationships** (how two variables move together). This page covers the three charts for that: the **histogram**, the **box plot** and the **scatter plot**. You will use them constantly when exploring a new dataset.

## Histograms

A **histogram** groups values into ranges called *bins* and draws a bar for the count in each bin. Unlike a bar chart, the bars touch, because the bins are next to each other on a number line.

```python
import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(1)
orders = rng.gamma(shape=2.0, scale=20.0, size=2000)

fig, ax = plt.subplots(figsize=(7, 3.5))
ax.hist(orders, bins=30, color="#1fdb78", edgecolor="white")
ax.axvline(orders.mean(), color="#0f2e24", linestyle="--", label=f"mean {orders.mean():.0f}")
ax.axvline(np.median(orders), color="#08744c", label=f"median {np.median(orders):.0f}")
ax.set_title("Order values have a long right tail")
ax.set_xlabel("Order value (USD)")
ax.set_ylabel("Number of orders")
ax.legend()
fig.tight_layout()
fig.savefig("order-histogram.png")
print(f"mean {orders.mean():.1f}, median {np.median(orders):.1f}")
```

```text
mean 39.9, median 33.3
```

![A histogram of 2,000 order values: most orders are between 10 and 60 dollars, with a long tail to the right; the dashed mean line sits to the right of the median line](/tutorials/charts/order-histogram.svg)

The chart shows what the statistics course described: a right-skewed distribution, where a few large orders pull the mean above the median. `axvline` draws a vertical reference line, which is a simple way to mark averages or targets.

The number of **bins** changes the picture. Too few hide the shape; too many make it noisy. Try a few values (`bins=10`, `30`, `60`) when exploring.

## Box plots

A **box plot** (box-and-whisker plot) summarises a distribution in five numbers, which makes it ideal for comparing several groups side by side:

- the **box** runs from the first quartile (Q1) to the third (Q3), so it holds the middle half of the data,
- the **line** inside the box is the median,
- the **whiskers** reach the furthest values within 1.5 × IQR of the box,
- **dots** beyond the whiskers are possible outliers.

```python
import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(2)
teams = {
    "Team A": rng.normal(3.0, 0.5, 80),
    "Team B": rng.normal(4.5, 1.8, 80),
    "Team C": np.append(rng.normal(3.5, 0.7, 78), [9.5, 11.0]),
}

fig, ax = plt.subplots(figsize=(7, 3.5))
ax.boxplot(list(teams.values()), tick_labels=list(teams.keys()))
ax.set_title("Delivery time by team")
ax.set_ylabel("Days")
fig.tight_layout()
fig.savefig("delivery-boxplot.png")
for name, days in teams.items():
    print(name, "median", round(float(np.median(days)), 1))
```

```text
Team A median 3.1
Team B median 4.3
Team C median 3.6
```

![Three box plots: Team A has a low, narrow box; Team B a higher, much wider box; Team C a narrow box with two outlier dots far above it](/tutorials/charts/delivery-boxplot.svg)

In one picture you see that team A is fast and consistent, team B is slower and unpredictable, and team C is usually fine but had two very late deliveries worth investigating.

## Scatter plots

A **scatter plot** shows two numeric variables at once: one dot per record, with one variable on the x axis and the other on the y axis. It answers questions like "do customers who visit more often spend more?"

```python
import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(3)
visits = rng.integers(1, 30, 150)
spend = 12 * visits + rng.normal(0, 40, 150) + 20

fig, ax = plt.subplots(figsize=(7, 3.5))
ax.scatter(visits, spend, s=18, alpha=0.6, color="#08744c")
slope, intercept = np.polyfit(visits, spend, 1)
xs = np.array([visits.min(), visits.max()])
ax.plot(xs, slope * xs + intercept, color="#0f2e24", label=f"trend: {slope:.1f} USD per visit")
ax.set_title("Customers who visit more spend more")
ax.set_xlabel("Visits per month")
ax.set_ylabel("Spend per month (USD)")
ax.legend()
fig.tight_layout()
fig.savefig("visits-scatter.png")
print("correlation", round(np.corrcoef(visits, spend)[0, 1], 2))
```

```text
correlation 0.93
```

![A scatter plot of 150 customers showing spend rising with visits per month, with a straight trend line through the dots](/tutorials/charts/visits-scatter.svg)

- `s=18` sets the dot size and `alpha=0.6` makes dots partly transparent, so overlapping dots show up darker.
- The trend line comes from `np.polyfit`, the least-squares line from the statistics course.

## Colour by group

A third variable can be shown with colour. Draw each group with its own `scatter` call and label:

```python
import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(4)
fig, ax = plt.subplots(figsize=(7, 3.5))
for name, centre, colour in [("Students", (20, 15), "#1fdb78"), ("Professionals", (35, 45), "#08744c")]:
    age = rng.normal(centre[0], 3, 60)
    hours = rng.normal(centre[1], 6, 60)
    ax.scatter(age, hours, s=18, alpha=0.7, color=colour, label=name)
ax.set_title("Two kinds of learners")
ax.set_xlabel("Age")
ax.set_ylabel("Learning hours per month")
ax.legend()
fig.tight_layout()
fig.savefig("groups-scatter.png")
print(len(ax.collections), "groups")
```

```text
2 groups
```

![A scatter plot with two clearly separate clouds of dots: younger students with fewer learning hours, and older professionals with more](/tutorials/charts/groups-scatter.svg)

Seeing groups like these in a scatter plot is often the first hint that a dataset should be split, or that a clustering model (covered in the machine-learning course) could find the groups automatically.

## Too many dots

With tens of thousands of points, a scatter plot becomes a solid blob. Make dots smaller and more transparent (`s=4, alpha=0.1`), plot a random sample of the points, or switch to `ax.hexbin(x, y, gridsize=30)`, which counts how many dots fall into each small hexagon and colours it by that count.

## Common mistakes

- **Using a bar chart of every value** instead of a histogram.
- **Judging a distribution from one bin size.**
- **Hiding outliers** by cutting the axis; show them, then decide what they mean.
- **Reading causation into a scatter plot.** A trend shows association only.
- **Overplotting** big datasets without transparency or hexbins.

## Summary

- Histograms show the shape of one numeric variable; try a few bin sizes.
- Box plots summarise median, quartiles and outliers, and compare groups side by side.
- Scatter plots show the relationship between two numeric variables; add a trend line with `np.polyfit`.
- Colour can add a third, categorical variable.
- For very many points, use small transparent dots or `hexbin`.
