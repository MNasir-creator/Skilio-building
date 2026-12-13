---
title: Data visualization introduction
summary: Why charts reveal what summary numbers hide, how Matplotlib is organised into figures and axes, and drawing and saving your first line chart.
chapter: Getting started
minutes: 10
quiz:
  - q: "In Matplotlib, what is an Axes?"
    kind: single
    options: ["One plot area with its own x and y axis", "The x axis line only", "The whole image file"]
    correct: [0]
    explain: "A Figure is the whole canvas; an Axes is one chart inside it, with its own axes, title and data."
  - q: "Which line is the usual way to start a Matplotlib chart?"
    kind: single
    options: ["fig, ax = plt.subplots()", "plt.chart()", "ax = matplotlib.new()"]
    correct: [0]
    explain: "plt.subplots() creates a figure and one (or more) axes in one step."
  - q: "Why plot data even after computing the mean and standard deviation?"
    kind: single
    options: ["Very different datasets can share the same summary numbers", "Charts are required by Python", "Summary numbers are always wrong"]
    correct: [0]
    explain: "Shapes, outliers, groups and trends are hidden by summary numbers but obvious in a chart."
  - q: "Which method saves a chart to a file?"
    kind: single
    options: ["fig.savefig('chart.png')", "fig.write('chart.png')", "plt.export('chart.png')"]
    correct: [0]
    explain: "savefig writes the figure; the file extension (.png, .svg, .pdf) chooses the format."
---
**Data visualization** means showing data as pictures: lines, bars, dots and shapes. A good chart lets people see in two seconds what a table of numbers would hide: a trend going up, a sudden drop, an outlier, two groups behaving differently. Data scientists use charts twice: first to **explore** data and find out what is going on, and then to **explain** findings to colleagues, managers and clients who will never read the code. This course teaches you to make clear, honest charts with **Matplotlib**, Python's most widely used plotting library, and with Pandas, which uses Matplotlib under the hood.

## Why not just use numbers?

Look at these two small datasets. Their averages are exactly the same:

```python
import statistics

steady = [50, 52, 49, 51, 50, 48, 51, 50]
spiky = [20, 85, 30, 80, 25, 90, 35, 36]
print(statistics.mean(steady), statistics.mean(spiky))
```

```text
50.125 50.125
```

The averages say "these are the same". A chart says the opposite at a glance. Statisticians have a famous example of this, called *Anscombe's quartet*: four datasets with the same mean, variance and correlation that look completely different when drawn. The lesson is simple: **always look at your data**.

## Installing and importing Matplotlib

Matplotlib is installed with `pip install matplotlib` and is included in most data science setups. Almost everyone imports its plotting interface like this:

```
import matplotlib.pyplot as plt
```

## Figures and axes

Matplotlib has two main objects:

- A **Figure** is the whole canvas, like a sheet of paper. It can hold one chart or many.
- An **Axes** is one chart on that canvas: the plotting area with its x axis, y axis, title and data. (The name is a little confusing: "Axes" means the whole chart, not just the axis lines.)

The cleanest way to start is `plt.subplots()`, which creates a figure and an axes together. You then call methods on the axes (`ax.plot`, `ax.set_title`, ...). This is called the *object-oriented* style, and it is what this course uses.

## Your first line chart

A line chart shows how a value changes over an ordered variable, usually time:

```python
import matplotlib.pyplot as plt

months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
visitors = [1200, 1350, 1290, 1600, 1720, 1650]

fig, ax = plt.subplots(figsize=(7, 3.5))
ax.plot(months, visitors, marker="o")
ax.set_title("Website visitors per month")
ax.set_xlabel("Month")
ax.set_ylabel("Visitors")
fig.tight_layout()
fig.savefig("first-line-chart.png")
print("saved", ax.get_title())
```

```text
saved Website visitors per month
```

![A line chart of website visitors rising from 1,200 in January to about 1,650 in June, with a dip in March](/tutorials/charts/first-line-chart.svg)

Step by step:

1. `figsize=(7, 3.5)` sets the size in inches (width, height).
2. `ax.plot(x, y)` draws the line; `marker="o"` adds a dot for each data point.
3. `set_title`, `set_xlabel` and `set_ylabel` add text. A chart without labels makes readers guess.
4. `fig.tight_layout()` adjusts the spacing so labels are not cut off.
5. `fig.savefig("file.png")` saves the image. Use `.svg` or `.pdf` for sharp images at any size, and `.png` for slides and chat messages.

In a Jupyter notebook the chart appears below the cell automatically. In a plain Python script, call `plt.show()` to open a window.

## Two lines on one chart

Calling `ax.plot` again draws another line on the same axes. Give each line a `label` and call `ax.legend()` so readers know which is which:

```python
import matplotlib.pyplot as plt

months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
steady = [50, 52, 49, 51, 50, 48]
spiky = [20, 85, 30, 80, 25, 90]

fig, ax = plt.subplots(figsize=(7, 3.5))
ax.plot(months, steady, marker="o", label="Shop A")
ax.plot(months, spiky, marker="o", label="Shop B")
ax.set_title("Daily orders: similar averages, very different patterns")
ax.set_ylabel("Orders")
ax.legend()
fig.tight_layout()
fig.savefig("two-lines.png")
print(len(ax.get_lines()), "lines")
```

```text
2 lines
```

![Two lines: Shop A stays flat around 50 orders, Shop B jumps up and down between 20 and 90](/tutorials/charts/two-lines.svg)

Shop A is steady; Shop B swings wildly. Planning staff and stock for these two shops requires completely different strategies, and the chart makes that obvious where the averages did not.

## Explore first, then explain

Charts for **exploration** are quick and rough: you make dozens, look at each for a few seconds, and throw most away. Charts for **explanation** are few and polished: one clear message, a title that states it, labelled axes, nothing extra. Later pages cover both: the chart types you will use for exploring, then how to style a chart so its message is unmistakable.

## Common mistakes

- **No title or axis labels.** Readers should never have to guess what a number means.
- **Calling `plt.plot` and `ax.plot` in the same code.** Mixing the two styles makes it unclear which chart is being changed. Pick the `fig, ax` style.
- **Forgetting `tight_layout`**, so long labels are cut off in the saved file.
- **Only looking at summary numbers** without ever drawing the data.

## Summary

- Charts reveal trends, outliers and patterns that summary numbers hide.
- A Figure is the canvas; an Axes is one chart on it. Start with `fig, ax = plt.subplots()`.
- `ax.plot` draws lines; add a title, axis labels and, for several lines, a legend.
- `fig.savefig` saves the chart; the extension chooses the format.
