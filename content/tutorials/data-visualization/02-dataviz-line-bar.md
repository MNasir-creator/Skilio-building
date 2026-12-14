---
title: Line charts and bar charts
summary: When to use a line and when to use bars, vertical and horizontal bars, sorting bars, grouped and stacked bars, and why bar charts must start at zero.
chapter: Chart types
minutes: 12
quiz:
  - q: "Which chart fits 'sales per product category' best?"
    kind: single
    options: ["A bar chart", "A line chart", "A scatter plot"]
    correct: [0]
    explain: "Categories have no natural order between them, so bars (not a connecting line) are the right choice."
  - q: "Why must the value axis of a bar chart start at zero?"
    kind: single
    options: ["Readers compare bar lengths, and a cut axis exaggerates differences", "Matplotlib requires it", "It looks nicer"]
    correct: [0]
    explain: "A bar's length is its message. Starting at 90 makes 95 look twice as big as 92."
  - q: "When is a horizontal bar chart (barh) a good idea?"
    kind: single
    options: ["When category names are long or there are many categories", "Only for negative values", "Never"]
    correct: [0]
    explain: "Horizontal bars leave room for long labels that would otherwise overlap or need rotating."
  - q: "What does the bottom= argument of ax.bar make possible?"
    kind: single
    options: ["Stacked bars", "Thicker bars", "A second y axis"]
    correct: [0]
    explain: "bottom= starts each bar on top of the previous series, which stacks them."
---
Line charts and bar charts are the two most common charts in business and science. They answer different questions, and choosing the wrong one is one of the most frequent charting mistakes. This page shows when to use each, and how to draw clear versions of both, including sorted, horizontal, grouped and stacked bars.

## Lines for change over time

A **line** connects points, which tells the reader "these values follow each other in order". That is right for time series (days, months, years) and for any other ordered variable, such as temperature or distance. The line's slope shows how fast things change.

```python
import matplotlib.pyplot as plt

days = list(range(1, 15))
signups = [30, 32, 35, 31, 40, 52, 55, 43, 45, 47, 46, 58, 66, 70]

fig, ax = plt.subplots(figsize=(7, 3.5))
ax.plot(days, signups, color="#08744c", linewidth=2)
ax.set_title("Sign-ups grew in the second week")
ax.set_xlabel("Day of the month")
ax.set_ylabel("Sign-ups")
ax.grid(alpha=0.3)
fig.tight_layout()
fig.savefig("signups-line.png")
print("max", max(signups), "on day", signups.index(max(signups)) + 1)
```

```text
max 70 on day 14
```

![A line chart of daily sign-ups climbing from about 30 to 70 over 14 days, with weekly bumps](/tutorials/charts/signups-line.svg)

`ax.grid(alpha=0.3)` adds faint grid lines that help readers read values without dominating the chart.

## Bars for comparing categories

A **bar** chart compares separate categories: products, countries, teams. There is no order "between" Tea and Coffee, so a connecting line would be misleading. Each bar's **length** shows its value:

```python
import matplotlib.pyplot as plt

categories = ["Drinks", "Food", "Kitchen", "Gifts"]
revenue = [5200, 3900, 2100, 2800]

fig, ax = plt.subplots(figsize=(7, 3.5))
bars = ax.bar(categories, revenue, color="#1fdb78")
ax.bar_label(bars)
ax.set_title("Revenue by category, March")
ax.set_ylabel("Revenue (USD)")
fig.tight_layout()
fig.savefig("category-bars.png")
print(len(bars), "bars")
```

```text
4 bars
```

![A vertical bar chart of revenue by category: Drinks 5200, Food 3900, Kitchen 2100, Gifts 2800, each with its value on top](/tutorials/charts/category-bars.svg)

`ax.bar_label(bars)` writes each value on its bar, so readers do not need to estimate against the axis.

## Sort the bars, and go horizontal

Two small changes make bar charts much easier to read:

1. **Sort** the bars by value (unless the categories have their own natural order, such as months or sizes). Readers then see the ranking immediately.
2. **Use horizontal bars** (`barh`) when names are long or there are many categories. The labels stay readable without rotating them.

```python
import matplotlib.pyplot as plt

products = ["Green tea", "Coffee beans", "Ceramic teapot", "Wildflower honey", "Butter biscuits"]
units = [320, 210, 45, 130, 260]

pairs = sorted(zip(units, products))
values = [u for u, _ in pairs]
names = [p for _, p in pairs]

fig, ax = plt.subplots(figsize=(7, 3.5))
bars = ax.barh(names, values, color="#08744c")
ax.bar_label(bars, padding=3)
ax.set_title("Units sold in March")
ax.set_xlabel("Units")
fig.tight_layout()
fig.savefig("sorted-barh.png")
print(names[-1], "sold the most")
```

```text
Green tea sold the most
```

![A horizontal bar chart sorted with the best-selling product, Green tea at 320 units, at the top and Ceramic teapot at 45 units at the bottom](/tutorials/charts/sorted-barh.svg)

`barh` draws the first item at the bottom, so sorting from smallest to largest puts the biggest bar on top, where people look first.

## Grouped bars

To compare two series across the same categories (this year and last year, for example), put their bars side by side. Shift each series by half a bar width:

```python
import numpy as np
import matplotlib.pyplot as plt

regions = ["North", "South", "East", "West"]
last_year = [42, 35, 28, 30]
this_year = [48, 33, 37, 31]

x = np.arange(len(regions))
width = 0.38
fig, ax = plt.subplots(figsize=(7, 3.5))
ax.bar(x - width / 2, last_year, width, label="2025", color="#c2dfcc")
ax.bar(x + width / 2, this_year, width, label="2026", color="#08744c")
ax.set_xticks(x, regions)
ax.set_title("Orders by region (thousands)")
ax.legend()
fig.tight_layout()
fig.savefig("grouped-bars.png")
print("East grew by", this_year[2] - last_year[2])
```

```text
East grew by 9
```

![Grouped bars comparing 2025 and 2026 orders for four regions; East shows the biggest growth](/tutorials/charts/grouped-bars.svg)

- `np.arange(len(regions))` gives one x position per region: 0, 1, 2, 3.
- `set_xticks(x, regions)` puts the region names under the groups.
- A pale colour for last year and a strong colour for this year guides the eye to the newer data.

## Stacked bars

A **stacked** bar shows a total and the parts that make it up. Use `bottom=` to start each series on top of the previous one:

```python
import numpy as np
import matplotlib.pyplot as plt

months = ["Jan", "Feb", "Mar", "Apr"]
web = np.array([300, 320, 310, 360])
app = np.array([150, 190, 240, 280])

fig, ax = plt.subplots(figsize=(7, 3.5))
ax.bar(months, web, label="Web", color="#08744c")
ax.bar(months, app, bottom=web, label="App", color="#1fdb78")
ax.set_title("Orders by channel: the app is growing")
ax.set_ylabel("Orders")
ax.legend()
fig.tight_layout()
fig.savefig("stacked-bars.png")
print("totals", (web + app).tolist())
```

```text
totals [450, 510, 550, 640]
```

![Stacked bars for four months, web orders at the bottom and app orders on top; the app part grows each month](/tutorials/charts/stacked-bars.svg)

Stacked bars make the total and the **bottom** series easy to compare, but the upper series are harder to compare because they do not start from the same baseline. If comparing the parts matters most, use grouped bars instead.

## Bars must start at zero

Readers judge bars by their **length**. If the value axis starts at 90 instead of 0, a bar of 95 looks twice as long as a bar of 92.5, which is a lie told with a picture. Matplotlib starts bar charts at zero by default; do not change it. Line charts are different: they show change, so their axis may start elsewhere if that makes the trend readable, as long as the axis is clearly labelled.

## Common mistakes

- **Lines between categories** that have no order.
- **Unsorted bars** that make the ranking hard to see.
- **Rotated, overlapping labels** where `barh` would solve the problem.
- **Cutting the bar axis** above zero.
- **Too many stacked segments.** More than three or four become unreadable.

## Summary

- Use lines for change over ordered values (usually time) and bars for comparing categories.
- Sort bars by value, and use `barh` for long names or many categories.
- `bar_label` writes values on bars.
- Grouped bars compare series side by side; stacked bars show totals and parts.
- Bar charts always start at zero.
