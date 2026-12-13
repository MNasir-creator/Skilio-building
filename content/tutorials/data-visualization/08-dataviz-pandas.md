---
title: Charts from Pandas, and choosing the right chart
summary: Plot DataFrames directly with .plot, chart grouped and pivoted data, combine Pandas plots with Matplotlib styling, and a practical guide to choosing the chart for each question.
chapter: Putting it together
minutes: 12
quiz:
  - q: "What does df.plot(kind='bar') use to draw the chart?"
    kind: single
    options: ["Matplotlib", "A separate Pandas drawing engine", "The web browser"]
    correct: [0]
    explain: "Pandas plotting is a convenient front end for Matplotlib, and it returns a Matplotlib Axes."
  - q: "Which question is best answered with a histogram?"
    kind: single
    options: ["How are delivery times spread out?", "How did revenue change month by month?", "Which product sold most?"]
    correct: [0]
    explain: "Histograms show distributions. Use lines for change over time and sorted bars for rankings."
  - q: "How do you get one line per category from long data (date, category, value)?"
    kind: single
    options: ["Pivot so each category becomes a column, then .plot()", "Call .plot() on the long table directly", "Use a pie chart"]
    correct: [0]
    explain: "DataFrame.plot draws one line per column, so pivot the categories into columns first."
  - q: "Why does df.plot(ax=ax) accept an ax argument?"
    kind: single
    options: ["To draw into an existing Matplotlib Axes, for example one panel of a grid", "To make the chart faster", "To set the colour"]
    correct: [0]
    explain: "Passing ax lets Pandas draw into a panel you created with plt.subplots."
---
In daily work your data is usually already in a Pandas DataFrame, and Pandas can draw it directly with `.plot()`. It uses Matplotlib under the hood and returns a normal Matplotlib `Axes`, so everything from the previous pages (titles, colours, highlights, small multiples) still applies. This page shows the Pandas shortcuts, how to shape data so the chart you want is one line of code, and finishes with a guide to choosing the right chart for each kind of question.

## DataFrame.plot

`df.plot()` draws one line per numeric column, using the index for the x axis. The `kind` argument picks other chart types: `"bar"`, `"barh"`, `"hist"`, `"box"`, `"scatter"`, `"area"` and more.

```python
import pandas as pd
import matplotlib.pyplot as plt

monthly = pd.DataFrame(
    {"web": [300, 320, 310, 360, 380, 400], "app": [150, 190, 240, 280, 350, 420]},
    index=pd.date_range("2026-01-01", periods=6, freq="MS"),
)
ax = monthly.plot(figsize=(7, 3.5), marker="o", color=["#6b7c72", "#08744c"],
                  title="App orders overtook web orders in June")
ax.set_ylabel("Orders")
ax.set_ylim(bottom=0)
ax.figure.tight_layout()
ax.figure.savefig("pandas-lines.png")
print(type(ax).__name__)
```

```text
Axes
```

![Two lines over six months: web orders rising slowly from 300 to 400, app orders rising quickly from 150 to 420 and crossing the web line in June](/tutorials/charts/pandas-lines.svg)

The date index gives nicely formatted month labels for free. Because `.plot()` returns an Axes, you continue with ordinary Matplotlib methods (`set_ylabel`, `set_ylim`), and `ax.figure` is its figure.

## Summarise, then plot

Most charts show a summary, not raw rows. Group first, then plot the result. Sorting before plotting gives a ranked bar chart:

```python
import pandas as pd

orders = pd.DataFrame({
    "category": ["Drinks", "Food", "Drinks", "Kitchen", "Gifts", "Food", "Drinks", "Gifts", "Kitchen", "Drinks"],
    "amount": [40, 25, 55, 120, 35, 30, 45, 60, 50, 50],
})
totals = orders.groupby("category")["amount"].sum().sort_values()
ax = totals.plot(kind="barh", figsize=(7, 3.5), color="#08744c",
                 title="Drinks bring in the most revenue")
ax.set_xlabel("Revenue (USD)")
ax.set_ylabel("")
ax.bar_label(ax.containers[0])
ax.figure.tight_layout()
ax.figure.savefig("pandas-barh.png")
print(totals.to_dict())
```

```text
{'Food': 55, 'Gifts': 95, 'Kitchen': 170, 'Drinks': 190}
```

![A sorted horizontal bar chart of revenue per category: Drinks at the top with 190, then Kitchen 170, Gifts 95 and Food 55](/tutorials/charts/pandas-barh.svg)

`ax.containers[0]` is the group of bars Pandas drew; passing it to `bar_label` writes the values.

## Long data: pivot first

Data from databases usually comes in **long** form: one row per date and category. `DataFrame.plot` draws one line per **column**, so pivot the categories into columns first:

```python
import pandas as pd

long = pd.DataFrame({
    "month": ["2026-01", "2026-01", "2026-01", "2026-02", "2026-02", "2026-02", "2026-03", "2026-03", "2026-03"],
    "city": ["Lahore", "Karachi", "Islamabad"] * 3,
    "orders": [120, 150, 60, 135, 148, 75, 160, 152, 90],
})
wide = long.pivot(index="month", columns="city", values="orders")
print(wide)
ax = wide.plot(figsize=(7, 3.5), marker="o", title="Lahore passed Karachi in March")
ax.set_ylabel("Orders")
ax.set_ylim(bottom=0)
ax.figure.tight_layout()
ax.figure.savefig("pandas-pivot.png")
```

```text
city     Islamabad  Karachi  Lahore
month                              
2026-01         60      150     120
2026-02         75      148     135
2026-03         90      152     160
```

![Three lines for Lahore, Karachi and Islamabad over three months; Lahore climbs past Karachi in March](/tutorials/charts/pandas-pivot.svg)

## Distributions by group

`hist` and `box` work per column too, and `DataFrame.boxplot(by=...)` compares a numeric column across groups in one call:

```python
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

rng = np.random.default_rng(8)
deliveries = pd.DataFrame({
    "courier": np.repeat(["FastShip", "CityPost", "QuickBox"], 100),
    "days": np.concatenate([rng.normal(2.5, 0.6, 100), rng.normal(4.0, 1.5, 100), rng.normal(3.0, 0.8, 100)]),
})
fig, axes = plt.subplots(1, 2, figsize=(9, 3.5))
deliveries["days"].plot(kind="hist", bins=25, ax=axes[0], color="#1fdb78", edgecolor="white",
                        title="All deliveries")
deliveries.boxplot(column="days", by="courier", ax=axes[1], grid=False)
axes[1].set_title("By courier")
fig.suptitle("")
fig.tight_layout()
fig.savefig("pandas-distributions.png")
print(deliveries.groupby("courier")["days"].median().round(1).to_dict())
```

```text
{'CityPost': 4.1, 'FastShip': 2.5, 'QuickBox': 2.9}
```

![Left: a histogram of all delivery times. Right: three box plots by courier, with CityPost slower and much more spread out than FastShip and QuickBox](/tutorials/charts/pandas-distributions.svg)

`ax=axes[0]` tells Pandas to draw into a panel you created yourself, so Pandas plots fit into any Matplotlib layout. (`fig.suptitle("")` removes an automatic title that `boxplot(by=...)` adds.)

## Choosing the right chart

Start from the **question**, not from the chart type:

| Question | Chart |
| --- | --- |
| How does a value change over time? | Line chart |
| How do categories compare, or which is biggest? | Bar chart, sorted (horizontal for long names) |
| What is the total, and what is it made of? | Stacked bar (few parts) |
| How are values of one variable spread out? | Histogram, or box plot to compare groups |
| Are two numeric variables related? | Scatter plot, with a trend line |
| How do many groups compare over time? | Small multiples with shared axes |
| One single number that matters? | Just show the number, large, with context ("1,240 sign-ups, +18% on last month") |

Pie charts work only for two or three parts of a whole; a sorted bar chart is almost always easier to read. And sometimes the best "chart" is a small, well-formatted table.

## A final checklist

Before you share a chart, ask:

1. Does the title state the message?
2. Are both axes labelled, with units?
3. Do bar charts start at zero, and do panels share scales where readers compare them?
4. Does colour mean something, and does the chart still work for colour-blind readers?
5. Is anything on the chart not helping the message? Remove it.

## Common mistakes

- **Plotting raw rows** when a summary is what you want to show.
- **Plotting long data directly**, which gives one tangled line; pivot first.
- **Accepting default titles** like the column name.
- **Choosing the chart before the question.**

## Summary

- `df.plot(kind=...)` draws DataFrames with Matplotlib and returns an Axes you can keep styling.
- Group and sort before plotting; pivot long data so each series is a column.
- Pass `ax=` to draw Pandas charts into your own Matplotlib layout.
- Pick the chart from the question: lines for time, sorted bars for comparisons, histograms and box plots for distributions, scatter plots for relationships.
