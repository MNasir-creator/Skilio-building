---
title: Several charts in one figure
summary: Grids of charts with plt.subplots, shared axes for fair comparisons, small multiples instead of crowded charts, layouts of different sizes, and saving for reports and slides.
chapter: Design
minutes: 11
quiz:
  - q: "What does fig, axes = plt.subplots(2, 3) create?"
    kind: single
    options: ["A figure with 2 rows and 3 columns of charts", "Two figures with three lines each", "A 2 by 3 inch figure"]
    correct: [0]
    explain: "The first number is rows and the second is columns; axes is a 2 × 3 array of Axes."
  - q: "Why use sharey=True when comparing groups in separate panels?"
    kind: single
    options: ["All panels use the same y scale, so heights are comparable", "It saves memory", "It hides the y axis"]
    correct: [0]
    explain: "With independent scales, a small group can look as big as a large one. A shared scale keeps comparisons fair."
  - q: "What are small multiples?"
    kind: single
    options: ["The same chart repeated for each group in a grid", "Very small fonts", "Charts saved at low resolution"]
    correct: [0]
    explain: "Small multiples repeat one simple chart per group, which is often clearer than one crowded chart."
  - q: "Which format stays sharp at any size?"
    kind: single
    options: ["SVG", "PNG at 72 dpi", "JPG"]
    correct: [0]
    explain: "SVG and PDF are vector formats: shapes and text are stored as instructions, not pixels."
---
Real analyses rarely fit in one chart. You might want a trend next to a breakdown, or the same chart for each of six regions. Matplotlib can place many axes in one figure. This page covers grids of charts, shared axes for fair comparisons, **small multiples** (one of the most useful ideas in data visualization), layouts with panels of different sizes, and how to save figures for different uses.

## A grid of charts

`plt.subplots(rows, cols)` returns a figure and an array of axes. Index the array to draw into each panel:

```python
import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(5)
months = np.arange(1, 13)
revenue = 100 + months * 8 + rng.normal(0, 6, 12)
orders = rng.gamma(2.0, 20.0, 500)

fig, axes = plt.subplots(1, 2, figsize=(9, 3.5))
axes[0].plot(months, revenue, marker="o", color="#08744c")
axes[0].set_title("Monthly revenue (thousands)")
axes[0].set_xlabel("Month")
axes[1].hist(orders, bins=25, color="#1fdb78", edgecolor="white")
axes[1].set_title("Order value distribution")
axes[1].set_xlabel("USD")
fig.suptitle("Store overview, 2026")
fig.tight_layout()
fig.savefig("two-panels.png")
print(axes.shape)
```

```text
(2,)
```

![Two charts side by side: a rising monthly revenue line on the left and a right-skewed histogram of order values on the right, under one overall title](/tutorials/charts/two-panels.svg)

- With one row, `axes` is a 1-D array (`axes[0]`, `axes[1]`); with several rows and columns it is 2-D (`axes[row, col]`).
- `fig.suptitle` sets a title for the whole figure.

## Small multiples

When one chart has too many lines, it becomes a "spaghetti chart". **Small multiples** repeat the same simple chart once per group in a grid, so each group is easy to read and the grid is easy to compare. Loop over the groups and the axes together:

```python
import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(6)
weeks = np.arange(1, 27)
regions = ["North", "South", "East", "West", "Central", "Coast"]

fig, axes = plt.subplots(2, 3, figsize=(9, 4.5), sharex=True, sharey=True)
for ax, region in zip(axes.flat, regions):
    trend = 1.5 if region == "East" else 0.3
    sales = 40 + trend * weeks + rng.normal(0, 4, len(weeks))
    ax.plot(weeks, sales, color="#08744c" if region == "East" else "#6b7c72")
    ax.set_title(region)
fig.suptitle("Weekly sales by region: only East is clearly growing")
fig.supxlabel("Week")
fig.supylabel("Sales (thousands)")
fig.tight_layout()
fig.savefig("small-multiples.png")
print(len(axes.flat), "panels")
```

```text
6 panels
```

![Six small line charts in a 2 by 3 grid, all on the same scale; the East panel's line climbs steeply while the other five stay roughly flat](/tutorials/charts/small-multiples.svg)

- `axes.flat` goes through a 2-D grid of axes one by one, which pairs nicely with `zip`.
- `sharex=True, sharey=True` gives every panel **the same scales**. This is essential: if each panel had its own y range, a flat line could be stretched to look as steep as East's.
- `fig.supxlabel` and `fig.supylabel` label the whole grid once instead of repeating labels on every panel.

## Panels of different sizes

Sometimes one chart is the main story and others support it. `plt.subplot_mosaic` lays out panels by name, using a small text picture of the layout:

```python
import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(7)
days = np.arange(1, 31)
visits = 500 + 10 * days + rng.normal(0, 40, 30)

fig, axd = plt.subplot_mosaic([["trend", "trend"], ["device", "source"]], figsize=(9, 5))
axd["trend"].plot(days, visits, color="#08744c")
axd["trend"].set_title("Daily visits in June")
axd["device"].bar(["Phone", "Laptop", "Tablet"], [62, 31, 7], color="#1fdb78")
axd["device"].set_title("Device (%)")
axd["source"].barh(["Search", "Social", "Email", "Direct"], [44, 26, 12, 18], color="#1fdb78")
axd["source"].set_title("Traffic source (%)")
fig.tight_layout()
fig.savefig("mosaic-layout.png")
print(sorted(axd))
```

```text
['device', 'source', 'trend']
```

![A dashboard-style figure: a wide line chart of daily visits on top, and two smaller bar charts for device and traffic source below it](/tutorials/charts/mosaic-layout.svg)

Each inner list is one row; repeating a name (`"trend", "trend"`) makes that panel span several cells.

## Saving figures

`fig.savefig` chooses the format from the file extension. A few useful options:

- **SVG or PDF** for reports and websites: vector formats stay sharp at any zoom.
- **PNG** for slides, chat and email; use `dpi=200` for crisp text on modern screens.
- `bbox_inches="tight"` trims empty margins.
- `transparent=True` removes the white background, useful on coloured slides.

```python
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(4, 3))
ax.plot([1, 2, 3], [2, 4, 3])
fig.savefig("chart.png", dpi=200, bbox_inches="tight")
fig.savefig("chart.svg", bbox_inches="tight")
print(fig.get_size_inches(), "inches at 200 dpi =", (fig.get_size_inches() * 200).astype(int), "pixels")
plt.close(fig)
```

```text
[4. 3.] inches at 200 dpi = [800 600] pixels
```

`plt.close(fig)` frees the memory of a figure you no longer need. When a script draws hundreds of charts in a loop, forgetting it slowly fills memory.

## Common mistakes

- **Independent y scales** in panels that readers will compare.
- **Repeating identical axis labels** on every panel instead of using `supxlabel` / `supylabel`.
- **Too many panels.** Beyond about 12, consider filtering to the important groups.
- **Overlapping titles and labels.** Call `fig.tight_layout()` (or create the figure with `layout="constrained"`).
- **Low-resolution PNGs** in reports.

## Summary

- `plt.subplots(rows, cols)` creates a grid; draw into `axes[i]` or `axes[row, col]`.
- Small multiples repeat one simple chart per group, and need shared axes to be fair.
- `fig.suptitle`, `supxlabel` and `supylabel` label the whole figure.
- `plt.subplot_mosaic` builds layouts with panels of different sizes.
- Save SVG/PDF for sharp documents, PNG with a high dpi for slides, and close figures you are done with.
