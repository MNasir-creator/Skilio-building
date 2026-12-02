---
title: Charts from DataFrames
summary: Draw line, bar, histogram, box and scatter charts straight from Pandas with matplotlib, add titles and labels, and pick the right chart for the question.
chapter: Analysis
minutes: 12
quiz:
  - q: "Which chart best shows how a value changes over time?"
    kind: single
    options: ["Pie chart", "Line chart", "Scatter plot"]
    correct: [1]
    explain: "A line connects values in time order, so trends are easy to see."
  - q: "What does `df.plot(kind=\"barh\")` draw?"
    kind: single
    options: ["Vertical bars", "Horizontal bars", "A histogram"]
    correct: [1]
    explain: "barh means horizontal bars, which leave room for long category names."
  - q: "Which chart shows the distribution of one numeric column?"
    kind: single
    options: ["Histogram", "Line chart", "Stacked bar"]
    correct: [0]
    explain: "A histogram counts how many values fall in each range (bin)."
  - q: "What does `df.plot(kind=\"scatter\", x=\"hours\", y=\"score\")` help you see?"
    kind: single
    options: ["Totals per group", "Whether two numeric columns move together", "Missing values"]
    correct: [1]
    explain: "Each point is one row; a rising cloud suggests a positive relationship."
  - q: "How do you save a chart to a file?"
    kind: single
    options: ["df.save(\"chart.png\")", "ax.figure.savefig(\"chart.png\")", "plt.export()"]
    correct: [1]
    explain: "plot returns an Axes; its figure has savefig."
---
A table of numbers tells you the facts; a chart tells you the story. A rising line, one bar much taller than the rest, a cluster of points: patterns that take a minute to find in a table jump out of a chart in a second. Every DataFrame and Series has a `.plot` method that draws charts with **matplotlib**, Python's standard charting library, so you can go from data to picture in one line. This page shows the main chart types, how to make them clear, and how to choose the right one.

> **Where to run these examples.** Charts need a place to appear. In Jupyter notebooks they show up under the cell automatically; in a script, call `plt.show()` or save the chart to a file. The examples here save PNG files with `savefig` and print a short check, so they also run in the "Try it yourself" box, which shows text output only. To see the pictures, run them on your own computer after `pip install pandas matplotlib`.

## Your first chart: a line

A line chart is the natural choice for values over time:

```python
import pandas as pd

monthly = pd.DataFrame(
    {"revenue": [1200, 1350, 1290, 1600, 1720, 1650]},
    index=pd.date_range("2026-01-01", periods=6, freq="MS"),
)
ax = monthly.plot(title="Monthly revenue")
ax.figure.savefig("revenue.png")
print(type(ax).__name__, "->", ax.get_title())
```

```text
Axes -> Monthly revenue
```

`plot()` with no arguments draws a line for each numeric column, using the index as the x axis. It returns an **Axes** object, the area of the chart, which you use to add labels or save the figure.

## Titles, labels and size

A chart someone else reads needs a title, axis labels with units, and a sensible size:

```python
import pandas as pd

monthly = pd.DataFrame(
    {"revenue": [1200, 1350, 1290, 1600, 1720, 1650],
     "costs": [900, 950, 1000, 1100, 1150, 1180]},
    index=pd.date_range("2026-01-01", periods=6, freq="MS"),
)
ax = monthly.plot(figsize=(8, 4), marker="o", title="Revenue and costs, first half of 2026")
ax.set_xlabel("Month")
ax.set_ylabel("Amount (USD)")
ax.set_ylim(bottom=0)
ax.grid(alpha=0.3)
ax.figure.tight_layout()
ax.figure.savefig("revenue_costs.png", dpi=150)
print(ax.get_ylabel(), "| lines:", len(ax.get_lines()), "| legend:", [t.get_text() for t in ax.get_legend().get_texts()])
```

```text
Amount (USD) | lines: 2 | legend: ['revenue', 'costs']
```

- `figsize=(width, height)` is in inches; `dpi` sets the resolution of the saved file.
- `marker="o"` puts a dot on each data point.
- `set_ylim(bottom=0)` starts the y axis at zero. Without it, small changes can look dramatic.
- `tight_layout()` stops labels from being cut off.

## Bar charts: comparing categories

Bars compare amounts across categories. Sort first, so the order carries meaning:

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore", "Islamabad"],
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0, 40.0],
})
by_city = orders.groupby("city")["revenue"].sum().sort_values()
ax = by_city.plot(kind="barh", title="Revenue by city", color="seagreen")
ax.set_xlabel("Revenue (USD)")
ax.set_ylabel("")
ax.figure.tight_layout()
ax.figure.savefig("by_city.png")
print(by_city)
```

```text
city
Multan        12.0
Islamabad     40.0
Karachi       54.0
Lahore       100.0
Name: revenue, dtype: float64
```

Horizontal bars (`barh`) leave room for long names and put the largest value at the top when the data is sorted ascending. Use `kind="bar"` for vertical bars when there are only a few short labels.

### Grouped and stacked bars

A table with several columns gives one bar per column within each category:

```python
import pandas as pd

sales = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Lahore", "Karachi", "Multan"],
    "product": ["pen", "book", "book", "bag", "pen", "bag"],
    "revenue": [15.0, 36.0, 60.0, 50.0, 18.0, 25.0],
})
table = sales.pivot_table(index="city", columns="product", values="revenue", aggfunc="sum", fill_value=0)
ax = table.plot(kind="bar", stacked=True, rot=0, title="Revenue by city and product")
ax.set_ylabel("Revenue (USD)")
ax.figure.savefig("stacked.png")
print(table)
print("bars drawn:", len(ax.patches))
```

```text
product   bag  book   pen
city                     
Karachi   0.0  36.0  18.0
Lahore   50.0  60.0  15.0
Multan   25.0   0.0   0.0
bars drawn: 9
```

`stacked=True` stacks the products on top of each other, so the full bar shows the city total and the pieces show the mix. Leave it out to draw grouped bars side by side. `rot=0` keeps the city names horizontal.

## Histograms: how values are spread

A histogram shows the **distribution** of one numeric column: how many values fall into each range:

```python
import pandas as pd

minutes = pd.Series([3, 8, 9, 12, 14, 15, 15, 16, 18, 21, 22, 25, 31, 44, 58])
ax = minutes.plot(kind="hist", bins=6, edgecolor="white", title="Time spent per lesson")
ax.set_xlabel("Minutes")
ax.figure.savefig("hist.png")
heights = [int(p.get_height()) for p in ax.patches]
print("rows per bin:", heights, "| total:", sum(heights))
```

```text
rows per bin: [4, 6, 2, 1, 1, 1] | total: 15
```

Most lessons take 10 to 20 minutes, with a long tail of slow ones to the right. The number of `bins` changes the picture, so try a few values; too few hides the shape and too many makes it noisy.

## Box plots: comparing distributions

A box plot summarises a distribution in one shape: the box covers the middle half of the values, the line inside is the median, and dots mark outliers. Box plots are ideal for comparing groups. With `by`, Pandas returns one Axes per column, so pick the `score` panel to add labels:

```python
import pandas as pd

scores = pd.DataFrame({
    "course": ["Python"] * 5 + ["Pandas"] * 5,
    "score": [55, 68, 72, 80, 95, 60, 62, 65, 70, 99],
})
axes = scores.plot(kind="box", column="score", by="course")
ax = axes["score"]
ax.set_title("Scores by course")
ax.set_ylabel("Score")
ax.figure.savefig("box.png")
print(scores.groupby("course")["score"].describe()[["min", "25%", "50%", "75%", "max"]])
```

```text
         min   25%   50%   75%   max
course                              
Pandas  60.0  62.0  65.0  70.0  99.0
Python  55.0  68.0  72.0  80.0  95.0
```

The printed table holds the same five numbers the boxes draw. Pandas' scores are tightly packed apart from one very high result, while Python's are spread more evenly.

## Scatter plots: two numbers together

A scatter plot draws one point per row, with one column on each axis. It shows whether two measurements move together:

```python
import pandas as pd

learners = pd.DataFrame({
    "hours": [2, 4, 5, 7, 8, 10, 12, 14, 15, 18],
    "score": [48, 55, 52, 63, 66, 70, 74, 79, 77, 88],
})
ax = learners.plot(kind="scatter", x="hours", y="score", title="Study hours and final score")
ax.set_xlabel("Hours studied")
ax.set_ylabel("Final score")
ax.figure.savefig("scatter.png")
print("correlation:", round(learners["hours"].corr(learners["score"]), 2))
```

```text
correlation: 0.98
```

The points rise from left to right and the correlation is close to 1, a strong positive relationship. Remember that correlation does not prove cause: motivated learners may both study more and score higher.

## Several charts in one figure

`subplots=True` draws each column in its own panel, sharing the x axis, which is clearer than one crowded chart when columns have different scales:

```python
import pandas as pd

daily = pd.DataFrame(
    {"visits": [120, 135, 128, 150, 160, 155, 170],
     "signups": [4, 6, 5, 9, 8, 7, 11]},
    index=pd.date_range("2026-03-02", periods=7, freq="D"),
)
axes = daily.plot(subplots=True, figsize=(7, 5), title=["Visits", "Sign-ups"], legend=False)
axes[0].figure.tight_layout()
axes[0].figure.savefig("panels.png")
print(len(axes), "panels:", [a.get_title() for a in axes])
```

```text
2 panels: ['Visits', 'Sign-ups']
```

## Choosing the right chart

| Question | Chart | Pandas |
|---|---|---|
| How does it change over time? | Line | `plot()` |
| Which category is biggest? | Bar (sorted) | `plot(kind="barh")` |
| What is the mix within each group? | Stacked bar | `plot(kind="bar", stacked=True)` |
| How are values spread? | Histogram | `plot(kind="hist")` |
| How do groups compare in spread? | Box plot | `plot(kind="box", by=...)` |
| Do two numbers move together? | Scatter | `plot(kind="scatter", x=..., y=...)` |

Pie charts exist (`kind="pie"`) but are hard to read when slices are similar; a sorted bar chart almost always works better.

## Making charts honest and clear

- **Start bar charts at zero.** Bars that start at 1,000 exaggerate small differences.
- **Label units** on the axes: USD, minutes, %.
- **Sort categories** by value unless they have a natural order (months, sizes).
- **One message per chart.** Say it in the title: "Lahore brings in half of revenue" is better than "Revenue by city".
- **Fewer colours.** Highlight the one bar that matters and keep the rest grey.

## Common mistakes

- **Plotting unsorted dates**, which draws a line that jumps back and forth. Sort the index first.
- **Plotting text columns**: only numeric columns are drawn; convert types first.
- **Charts with no labels or units.**
- **Too many lines** in one chart: use `subplots=True` or show only the top few.
- **Forgetting to save or show**: in a script, call `plt.show()` or `savefig`.

## Summary

- `df.plot()` draws charts with matplotlib and returns an Axes for labels, limits and saving.
- `kind` picks the chart: `"line"`, `"bar"`, `"barh"`, `"hist"`, `"box"`, `"scatter"`, `"pie"`.
- Add a title, axis labels with units and a zero baseline; `tight_layout()` and `savefig` finish the job.
- Pick the chart from the question: time → line, categories → bar, spread → histogram or box, relationship → scatter.
