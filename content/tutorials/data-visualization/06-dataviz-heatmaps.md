---
title: Heatmaps and correlation charts
summary: Show a whole table of numbers as colour with imshow, label and annotate the cells, pick sequential or diverging colour maps, and draw correlation matrices and missing-value maps.
chapter: Chart types
minutes: 12
quiz:
  - q: "Which colour map suits a correlation matrix, with values from -1 to +1?"
    kind: single
    options: ["A diverging map, such as RdBu, centred on 0", "A sequential map, such as Greens, from 0 to 1", "A rainbow map, such as jet"]
    correct: [0]
    explain: "Correlations have a meaningful middle (0) and two directions. A diverging map shows both directions with different colours and 0 as a neutral colour."
  - q: "Why set vmin and vmax on a heatmap?"
    kind: single
    options: ["To fix the colour scale, so colours mean the same values across charts", "To make the chart bigger", "To sort the rows"]
    correct: [0]
    explain: "Without them, Matplotlib stretches the colours to each chart's own minimum and maximum, so the same colour can mean different values in two charts."
  - q: "What must every heatmap have so readers can read values from the colours?"
    kind: single
    options: ["A colour bar (or numbers written in the cells)", "A legend for every row", "Grid lines"]
    correct: [0]
    explain: "Colour alone has no units. A colour bar maps colours to values; writing the numbers in the cells is even clearer for small tables."
  - q: "Why are rainbow colour maps such as jet a bad choice?"
    kind: single
    options: ["Their brightness jumps around, creating false borders, and they fail for colour-blind readers", "They are slower to draw", "They only work for negative numbers"]
    correct: [0]
    explain: "Perceptually uniform maps such as viridis change brightness smoothly, so equal steps in value look like equal steps in colour."
---
Line, bar and scatter charts show a few series at a time. Sometimes you want to see a whole **table** at once: sales for every weekday and hour, the correlation between every pair of columns, or which values are missing in a dataset. A **heatmap** draws each cell of a table as a coloured square, so patterns jump out that would be hidden in a grid of numbers.

## A first heatmap with imshow

Here are **Sample** website visits, in hundreds, for each day of the week and each block of four hours:

```python
import matplotlib.pyplot as plt
import numpy as np

days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
hours = ["0-4", "4-8", "8-12", "12-16", "16-20", "20-24"]
visits = np.array([
    [2, 5, 14, 16, 18, 9],
    [2, 5, 15, 17, 19, 9],
    [2, 6, 15, 16, 18, 10],
    [2, 5, 14, 17, 20, 11],
    [3, 5, 13, 15, 16, 14],
    [4, 3, 8, 15, 17, 16],
    [4, 3, 7, 13, 15, 12],
])

fig, ax = plt.subplots(figsize=(6.5, 4))
image = ax.imshow(visits, cmap="Greens", vmin=0, vmax=20)
ax.set_xticks(range(len(hours)), labels=hours)
ax.set_yticks(range(len(days)), labels=days)
ax.set_xlabel("Time of day")
ax.set_title("Visits peak on weekday afternoons and evenings")
fig.colorbar(image, ax=ax, label="Visits (hundreds)")
fig.tight_layout()
fig.savefig("heatmap-visits.png")

row, col = np.unravel_index(visits.argmax(), visits.shape)
print("busiest:", days[row], hours[col], "with", visits[row, col] * 100, "visits")
```

```text
busiest: Thu 16-20 with 2000 visits
```

![A grid of seven rows (days) by six columns (hours) in shades of green; the darkest cells are weekday afternoons and evenings, and the lightest are night hours](/tutorials/charts/heatmap-visits.svg)

The important parts:

- `ax.imshow(table)` draws a 2D array as coloured cells; row 0 is at the top, like a table.
- `cmap="Greens"` is the **colour map**: light for small values, dark for large ones.
- `vmin=0, vmax=20` fix the ends of the colour scale. Without them, the lightest colour is the smallest value in **this** table, not 0, which exaggerates small differences and makes two heatmaps impossible to compare.
- `fig.colorbar` adds the scale. A heatmap without a colour bar (or numbers in the cells) cannot be read.
- `set_xticks(positions, labels=...)` puts the real names on the axes instead of 0, 1, 2.

## Writing the numbers in the cells

For small tables, show the exact value in each cell. Choose white text on dark cells and dark text on light cells so every number stays readable:

```python
import matplotlib.pyplot as plt
import numpy as np

products = ["Tea", "Coffee", "Juice", "Water"]
quarters = ["Q1", "Q2", "Q3", "Q4"]
sales = np.array([
    [42, 38, 30, 45],
    [55, 52, 48, 60],
    [12, 25, 33, 15],
    [20, 31, 40, 22],
])

fig, ax = plt.subplots(figsize=(5, 3.5))
image = ax.imshow(sales, cmap="Greens", vmin=0, vmax=60)
ax.set_xticks(range(4), labels=quarters)
ax.set_yticks(range(4), labels=products)
for i in range(sales.shape[0]):
    for j in range(sales.shape[1]):
        colour = "white" if sales[i, j] > 35 else "black"
        ax.text(j, i, sales[i, j], ha="center", va="center", color=colour)
ax.set_title("Juice and water sell best in Q3")
fig.colorbar(image, ax=ax, label="Sales (thousand USD)")
fig.tight_layout()
fig.savefig("heatmap-annotated.png")
print(sales.sum(axis=1))
```

```text
[155 215  85 113]
```

![A four by four heatmap of products by quarter with each cell's value written in it; coffee has the darkest row and juice and water are darkest in Q3](/tutorials/charts/heatmap-annotated.svg)

`ax.text(x, y, ...)` uses the column number as `x` and the row number as `y`. Writing the values turns the heatmap into a table that also shows the pattern.

## Choosing a colour map

| Kind of data | Colour map type | Good choices |
|---|---|---|
| Values from low to high (counts, sales) | **Sequential**: one hue, light to dark | `Greens`, `Blues`, `viridis` |
| Values above and below a meaningful middle (change, correlation) | **Diverging**: two hues, neutral in the middle | `RdBu`, `PuOr`, `BrBG` |
| Categories | Not a heatmap: use distinct colours | |

Avoid rainbow maps such as `jet`. Their brightness goes up and down, which creates borders in the data that are not really there, and they are very hard for colour-blind readers. `viridis` (Matplotlib's default) was designed to change brightness evenly and to work in greyscale.

## Correlation matrices

A heatmap of the **correlation matrix** is one of the first charts many data scientists draw for a new dataset. It shows at a glance which columns move together. Correlations go from −1 to +1 with 0 meaning "no straight-line relationship", so they need a **diverging** map centred on 0:

```python
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

rng = np.random.default_rng(4)
n = 200
size = rng.uniform(40, 200, n)
df = pd.DataFrame({
    "size": size,
    "rooms": (size / 35 + rng.normal(0, 0.7, n)).round(),
    "age": rng.uniform(0, 60, n),
    "distance": rng.uniform(1, 30, n),
})
df["price"] = 1500 * df["size"] - 800 * df["age"] - 2500 * df["distance"] + rng.normal(0, 30000, n)

corr = df.corr().round(2)
print(corr)

fig, ax = plt.subplots(figsize=(5.5, 4.5))
image = ax.imshow(corr, cmap="RdBu", vmin=-1, vmax=1)
ax.set_xticks(range(len(corr)), labels=corr.columns, rotation=45, ha="right")
ax.set_yticks(range(len(corr)), labels=corr.columns)
for i in range(len(corr)):
    for j in range(len(corr)):
        value = corr.iloc[i, j]
        ax.text(j, i, f"{value:.2f}", ha="center", va="center",
                color="white" if abs(value) > 0.6 else "black")
ax.set_title("Price rises with size and falls with distance")
fig.colorbar(image, ax=ax, label="Correlation")
fig.tight_layout()
fig.savefig("heatmap-correlation.png")
```

```text
          size  rooms   age  distance  price
size      1.00   0.88  0.02      0.06   0.86
rooms     0.88   1.00  0.00      0.08   0.75
age       0.02   0.00  1.00     -0.02  -0.17
distance  0.06   0.08 -0.02      1.00  -0.22
price     0.86   0.75 -0.17     -0.22   1.00
```

![A five by five correlation heatmap in red and blue; size, rooms and price form a dark blue block of strong positive correlations, price and distance are light red, and age and distance are almost white near zero](/tutorials/charts/heatmap-correlation.svg)

With `RdBu`, strong positive correlations are blue, strong negative ones red, and values near 0 almost white, so the eye goes straight to the strong relationships. `vmin=-1, vmax=1` keeps 0 exactly in the middle. The diagonal is always 1, because every column correlates perfectly with itself, and the matrix is symmetric: the top-right half repeats the bottom-left.

Remember from the statistics course that correlation only measures **straight-line** relationships and says nothing about cause. A heatmap tells you which pairs to look at more closely with a scatter plot.

## Where are the missing values?

A heatmap of `isna()` shows the pattern of missing data, which helps you decide how to clean it. Missing values spread at random are usually less worrying than a block where one source stopped sending data:

```python
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

rng = np.random.default_rng(2)
df = pd.DataFrame(rng.normal(size=(40, 5)), columns=["age", "income", "city", "visits", "spend"])
df.loc[rng.choice(40, 4, replace=False), "age"] = np.nan
df.loc[25:34, "income"] = np.nan          # a block: maybe a broken import
df.loc[rng.choice(40, 2, replace=False), "spend"] = np.nan

fig, ax = plt.subplots(figsize=(5, 4))
ax.imshow(df.isna(), cmap="Greys", aspect="auto", interpolation="nearest", vmin=0, vmax=1)
ax.set_xticks(range(df.shape[1]), labels=df.columns)
ax.set_ylabel("Row")
ax.set_title("Income is missing for rows 25 to 34")
fig.tight_layout()
fig.savefig("heatmap-missing.png")
print(df.isna().sum())
```

```text
age        4
income    10
city       0
visits     0
spend      2
dtype: int64
```

![A grid with one column per variable where missing values are black; income has one solid black block from row 25 to 34, age and spend have a few scattered black cells](/tutorials/charts/heatmap-missing.svg)

`aspect="auto"` lets the cells stretch to fill the figure instead of staying square, which is useful when the table has many more rows than columns.

## Common mistakes

- **No colour bar and no numbers.** The reader cannot tell what the colours mean.
- **A sequential map for data with a meaningful middle.** Use a diverging map centred on that value.
- **Letting the colour scale float.** Set `vmin` and `vmax`, especially when comparing several heatmaps.
- **Rainbow colour maps.** Use `viridis` or a single-hue map instead.
- **Too many cells.** A 200 × 200 heatmap is texture, not information. Sort, group or filter first.

## Summary

- A heatmap shows a table as coloured cells; `ax.imshow` draws it and `fig.colorbar` explains the colours.
- Fix the colour range with `vmin` and `vmax`, and label the axes with `set_xticks`/`set_yticks`.
- Use sequential maps for low-to-high values and diverging maps for values around a middle, such as correlations.
- Write the values in the cells for small tables, choosing the text colour for contrast.
- Correlation and missing-value heatmaps are quick, powerful first looks at a new dataset.
