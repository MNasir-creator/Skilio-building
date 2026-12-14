---
title: Making charts clear and honest
summary: Titles that state the message, colour with a purpose (and for colour-blind readers), highlighting what matters, annotations, axis formatting, and the tricks that make charts mislead.
chapter: Design
minutes: 12
quiz:
  - q: "Which title is best for a chart shown to a manager?"
    kind: single
    options: ["App orders overtook web orders in April", "Orders chart", "Figure 3"]
    correct: [0]
    explain: "A title that states the finding tells readers what to see, so they do not have to work it out."
  - q: "You want readers to notice one region among eight. What works best?"
    kind: single
    options: ["Grey for all regions and one strong colour for the important one", "Eight bright different colours", "A 3D effect"]
    correct: [0]
    explain: "Highlighting one series in colour against grey pulls the eye exactly where you want it."
  - q: "Which colour pair is hardest for many colour-blind readers to tell apart?"
    kind: single
    options: ["Red and green", "Dark blue and orange", "Black and light grey"]
    correct: [0]
    explain: "Red-green colour blindness is the most common kind. Vary lightness too, or use blue and orange."
  - q: "Which of these can make a chart misleading?"
    kind: multiple
    options: ["Starting a bar chart's axis at 90", "Using two different y scales without saying so", "Labelling both axes"]
    correct: [0, 1]
    explain: "Cut bar axes and hidden dual scales exaggerate or invent relationships. Labels help, not hurt."
---
A chart is a message. Every choice (title, colour, scale, what is drawn and what is left out) either makes that message clearer or gets in its way. This page turns quick exploration charts into charts you can put in a report or a presentation: titles that say something, colour used on purpose, highlights and annotations that point at the story, tidy axes, and the common tricks that make charts misleading, so you never use them by accident.

## Say the message in the title

A label like "Revenue by month" describes the chart; a title like "Revenue doubled after the app launch" tells the reader what to see. For charts meant to **explain**, write the finding as the title and put the plain description in the axis labels.

## Highlight what matters

When everything is colourful, nothing stands out. A powerful technique is to draw most of the data in **grey** and the important part in **one strong colour**:

```python
import matplotlib.pyplot as plt

regions = ["North", "South", "East", "West", "Central", "Coast"]
growth = [4, 2, 15, 3, 5, 1]
colours = ["#08744c" if r == "East" else "#c9d1cc" for r in regions]

fig, ax = plt.subplots(figsize=(7, 3.5))
bars = ax.bar(regions, growth, color=colours)
ax.bar_label(bars, fmt="%d%%")
ax.set_title("East grew three times faster than any other region")
ax.set_ylabel("Growth vs last year (%)")
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig("highlight-bars.png")
print(regions[growth.index(max(growth))])
```

```text
East
```

![Six bars in light grey with only the East bar in dark green, clearly the tallest at 15 percent](/tutorials/charts/highlight-bars.svg)

`ax.spines[["top", "right"]].set_visible(False)` removes the box lines at the top and right. They carry no information, and removing such clutter makes the data stand out.

## Annotate the important points

`ax.annotate` adds text with an optional arrow pointing at a data point. One or two annotations explain *why* something happened:

```python
import matplotlib.pyplot as plt

weeks = list(range(1, 13))
users = [100, 104, 109, 112, 115, 160, 172, 180, 185, 191, 196, 204]

fig, ax = plt.subplots(figsize=(7, 3.5))
ax.plot(weeks, users, color="#08744c", linewidth=2)
ax.annotate("App launched", xy=(6, 160), xytext=(2.5, 175),
            arrowprops={"arrowstyle": "->", "color": "#0f2e24"})
ax.set_title("Weekly active users jumped after the app launch")
ax.set_xlabel("Week")
ax.set_ylabel("Active users")
ax.set_ylim(0, 220)
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig("annotated-line.png")
print("jump in week 6:", users[5] - users[4])
```

```text
jump in week 6: 45
```

![A line of weekly active users rising slowly, then jumping in week 6 where an arrow labelled 'App launched' points](/tutorials/charts/annotated-line.svg)

`xy` is the point the arrow points at, in data coordinates; `xytext` is where the text goes.

## Colour with a purpose

Use colour to **encode** something, not to decorate:

- **Categories**: different hues (green, blue, orange). Keep it to about six; beyond that, readers cannot match colours to the legend.
- **Ordered values** (low to high): one hue from light to dark. Matplotlib's built-in *colormaps* such as `"viridis"` or `"Greens"` do this.
- **Values around a middle point** (loss and profit, below and above target): two hues that meet at a neutral colour, such as the `"RdBu"` colormap.

About 1 in 12 men and 1 in 200 women have some colour blindness, most often difficulty telling **red from green**. Choose palettes that also differ in lightness, and do not rely on colour alone: add labels, markers or line styles.

```python
import numpy as np
import matplotlib.pyplot as plt

months = np.arange(1, 13)
fig, ax = plt.subplots(figsize=(7, 3.5))
styles = [("Plan A", "-", "o"), ("Plan B", "--", "s"), ("Plan C", ":", "^")]
for i, (name, line, marker) in enumerate(styles):
    ax.plot(months, 10 + months * (i + 1) * 0.8, linestyle=line, marker=marker, label=name)
ax.set_title("Each line differs by colour, line style and marker")
ax.set_xlabel("Month")
ax.set_ylabel("Members (thousands)")
ax.legend()
fig.tight_layout()
fig.savefig("accessible-lines.png")
print("styles:", [s[1] for s in styles])
```

```text
styles: ['-', '--', ':']
```

![Three lines in different colours, each also with a different line style (solid, dashed, dotted) and marker (circle, square, triangle)](/tutorials/charts/accessible-lines.svg)

Even printed in black and white, these three lines remain distinguishable.

## Tidy axes and numbers

Readers should not have to count zeros. Format tick labels with a formatter, and keep the number of ticks reasonable:

```python
import matplotlib.pyplot as plt
from matplotlib.ticker import FuncFormatter

years = [2021, 2022, 2023, 2024, 2025, 2026]
revenue = [1_200_000, 1_450_000, 2_100_000, 2_600_000, 3_900_000, 4_400_000]

fig, ax = plt.subplots(figsize=(7, 3.5))
ax.bar(years, revenue, color="#08744c")
ax.yaxis.set_major_formatter(FuncFormatter(lambda v, _: f"${v / 1e6:.0f}M"))
ax.set_xticks(years)
ax.set_title("Revenue has grown every year since 2021")
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig("formatted-axis.png")
print(ax.yaxis.get_major_formatter()(3_000_000, 0))
```

```text
$3M
```

![A bar chart of yearly revenue with the y axis labelled $0M, $1M, $2M and so on, instead of long numbers](/tutorials/charts/formatted-axis.svg)

`FuncFormatter` takes a function that turns a tick value into text. Here 3,000,000 becomes "$3M".

## How charts mislead

Most misleading charts are made by accident. Avoid these:

- **Cut axes on bar charts.** A bar's length must start at zero.
- **Unequal or reversed axes.** A y axis that goes down while values go up is very confusing.
- **Two y axes with different scales.** Almost any two lines can be made to look related by choosing the scales. If you must use `ax.twinx()`, label both axes clearly in the colour of their line.
- **3D effects and pie charts with many slices.** Perspective distorts sizes, and people compare angles badly. A sorted bar chart nearly always works better than a pie with more than three slices.
- **Cherry-picked time ranges.** Showing only the last three weeks can hide that the yearly trend is the opposite.
- **Missing context.** "Up 50%" from 2 to 3 customers is not news. Show the absolute numbers too.

## Common mistakes

- **Rainbow colours** for categories that do not need them.
- **Legends far from the lines.** Labelling lines directly at their ends is often clearer.
- **Tiny text.** Increase font sizes for slides (`plt.rcParams["font.size"] = 12`).
- **Default titles** that describe instead of explain.

## Summary

- Put the finding in the title; put descriptions in axis labels.
- Grey for context and one strong colour for the point makes the message obvious.
- Annotate events that explain the data.
- Use colour to encode meaning, keep categories to about six, and never rely on colour alone.
- Format ticks for humans, and avoid cut bar axes, hidden dual scales, 3D effects and cherry-picked ranges.
