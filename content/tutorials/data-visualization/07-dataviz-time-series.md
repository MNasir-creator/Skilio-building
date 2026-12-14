---
title: Charts of data over time
summary: Plot real dates with readable axes, smooth noisy daily data with rolling averages, compare periods and seasons, and mark events on a time-series chart.
chapter: Chart types
minutes: 12
quiz:
  - q: "Daily sales jump up and down a lot. What helps readers see the trend?"
    kind: single
    options: ["A 7-day rolling average drawn over the faint daily line", "Removing the dates from the axis", "A pie chart of each day"]
    correct: [0]
    explain: "A rolling average smooths out day-to-day noise and weekly patterns, while the faint daily line still shows the real values."
  - q: "Why use real datetime values on the x-axis instead of text labels?"
    kind: single
    options: ["Matplotlib spaces them by real time and chooses readable date ticks", "Text labels are not allowed", "It makes the line thicker"]
    correct: [0]
    explain: "With real dates, gaps in the data appear as gaps in time, and the axis can show months or years automatically."
  - q: "What does a 7-day rolling mean give for the first 6 days with default settings?"
    kind: single
    options: ["NaN, because there are not yet 7 values", "The value of day 1", "Zero"]
    correct: [0]
    explain: "By default the window must be full. min_periods can relax this, but then the first values are based on fewer days."
  - q: "To compare this year's monthly sales with last year's, a good chart is..."
    kind: single
    options: ["One line per year, with the months on the x-axis", "One long line over both years with no labels", "A stacked bar of both years"]
    correct: [0]
    explain: "Putting each year on the same January to December axis lines up the seasons, so differences between years are easy to see."
---
Most business data is about **time**: daily sales, weekly sign-ups, hourly temperatures. Line charts are the natural choice, but time series bring their own problems. Dates must be readable, daily data is noisy, and seasons and special events need explaining. This page shows how to handle each of these with Matplotlib and Pandas.

## Real dates on the axis

Always store time as real dates, not as text. Pandas `pd.date_range` creates a run of dates, and Matplotlib places them correctly on the axis. We build a **Sample** year of daily orders for a shop, with a slow upward trend, busier weekends and random noise:

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(8)
days = pd.date_range("2026-01-01", "2026-12-31", freq="D")
trend = np.linspace(100, 160, len(days))
weekend = np.where(days.dayofweek >= 5, 35, 0)
orders = pd.Series((trend + weekend + rng.normal(0, 15, len(days))).round(), index=days, name="orders")
print(orders.head(7))
print("days:", len(orders), " average:", orders.mean().round(1))
```

```text
2026-01-01     74.0
2026-01-02     80.0
2026-01-03    115.0
2026-01-04    130.0
2026-01-05     66.0
2026-01-06     98.0
2026-01-07     87.0
Freq: D, Name: orders, dtype: float64
days: 365  average: 139.5
```

The index is a `DatetimeIndex`, so Pandas knows these are dates: `days.dayofweek` gives 0 for Monday up to 6 for Sunday. 1 January 2026 was a Thursday, so the 3rd and 4th (Saturday and Sunday) have higher values.

## The raw daily line is noisy

```python
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

rng = np.random.default_rng(8)
days = pd.date_range("2026-01-01", "2026-12-31", freq="D")
trend = np.linspace(100, 160, len(days))
weekend = np.where(days.dayofweek >= 5, 35, 0)
orders = pd.Series((trend + weekend + rng.normal(0, 15, len(days))).round(), index=days)

fig, ax = plt.subplots(figsize=(8, 3.5))
ax.plot(orders.index, orders, color="#047857", linewidth=0.8)
ax.set_title("Daily orders, 2026")
ax.set_ylabel("Orders")
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig("ts-daily-raw.png")
print("lowest day:", orders.idxmin().date(), " highest day:", orders.idxmax().date())
```

```text
lowest day: 2026-01-05  highest day: 2026-12-26
```

![A jagged green line across the year that zig-zags every week, rising slowly from about 100 to about 170](/tutorials/charts/ts-daily-raw.svg)

The weekly zig-zag and the random noise hide the slow rise across the year. Matplotlib did choose readable month labels automatically, because the x-values are real dates.

## Rolling averages show the trend

A **rolling average** (or moving average) replaces each day with the average of the last few days. A 7-day window covers exactly one week, so the weekend bumps cancel out. Draw the daily values faintly in the background and the rolling average strongly on top: readers see both the real data and the trend.

```python
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

rng = np.random.default_rng(8)
days = pd.date_range("2026-01-01", "2026-12-31", freq="D")
trend = np.linspace(100, 160, len(days))
weekend = np.where(days.dayofweek >= 5, 35, 0)
orders = pd.Series((trend + weekend + rng.normal(0, 15, len(days))).round(), index=days)

weekly = orders.rolling(7).mean()
print(weekly.head(8).round(1))

fig, ax = plt.subplots(figsize=(8, 3.5))
ax.plot(orders.index, orders, color="#c9d1cc", linewidth=0.8, label="daily")
ax.plot(weekly.index, weekly, color="#047857", linewidth=2.2, label="7-day average")
ax.set_title("Orders grew steadily through the year")
ax.set_ylabel("Orders per day")
ax.legend(frameon=False)
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig("ts-rolling.png")
```

```text
2026-01-01     NaN
2026-01-02     NaN
2026-01-03     NaN
2026-01-04     NaN
2026-01-05     NaN
2026-01-06     NaN
2026-01-07    92.9
2026-01-08    98.7
Freq: D, dtype: float64
```

![A faint grey jagged daily line with a smooth dark green 7-day average on top that climbs steadily from about 100 to about 170](/tutorials/charts/ts-rolling.svg)

The first six values are `NaN`, because a full 7-day window is not available until day 7. `rolling(7, min_periods=1)` would fill them using fewer days, but those early values are then less reliable. Wider windows (30 days) smooth more but react more slowly to real changes.

## Resampling: from days to months

Sometimes you want fewer, bigger time steps. `resample` groups a time series by period, like `groupby` for dates. `"MS"` means "month start"; `"W"` would mean weekly:

```python
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

rng = np.random.default_rng(8)
days = pd.date_range("2026-01-01", "2026-12-31", freq="D")
trend = np.linspace(100, 160, len(days))
weekend = np.where(days.dayofweek >= 5, 35, 0)
orders = pd.Series((trend + weekend + rng.normal(0, 15, len(days))).round(), index=days)

monthly = orders.resample("MS").sum()
print(monthly.head(3))

fig, ax = plt.subplots(figsize=(8, 3.5))
ax.bar(monthly.index, monthly, width=20, color="#047857")
ax.set_title("Monthly orders, 2026")
ax.set_ylabel("Orders per month")
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig("ts-monthly.png")
print("best month:", monthly.idxmax().strftime("%B"), int(monthly.max()))
```

```text
2026-01-01    3436.0
2026-02-01    3256.0
2026-03-01    3931.0
Freq: MS, dtype: float64
best month: December 5236
```

![Twelve green bars, one per month, rising from January to December; February and the 30-day months (April, June, September, November) are a little lower than the months next to them because they have fewer days](/tutorials/charts/ts-monthly.svg)

Monthly **totals** have a trap: months have different lengths, so February (28 days) and the 30-day months look worse than their neighbours just because they are shorter. Use `.mean()` instead of `.sum()` for the average per day when that matters.

## Comparing years

To compare this year with last year, put each year on the **same** January-to-December axis, one line per year. The seasons line up and differences between years become obvious:

```python
import matplotlib.pyplot as plt

months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
sales_2025 = [80, 75, 90, 95, 100, 120, 135, 130, 105, 100, 140, 190]
sales_2026 = [95, 90, 104, 110, 118, 140, 150, 151, 120, 118, 165, 220]

fig, ax = plt.subplots(figsize=(8, 3.5))
ax.plot(months, sales_2025, color="#9ca3af", marker="o", label="2025")
ax.plot(months, sales_2026, color="#047857", marker="o", linewidth=2.2, label="2026")
ax.set_title("2026 beat 2025 in every month, with the same seasonal shape")
ax.set_ylabel("Sales (thousand USD)")
ax.legend(frameon=False)
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig("ts-years.png")

growth = [(b - a) / a * 100 for a, b in zip(sales_2025, sales_2026)]
print("growth per month (%):", [round(g) for g in growth])
```

```text
growth per month (%): [19, 20, 16, 16, 18, 17, 11, 16, 14, 18, 18, 16]
```

![Two lines over January to December; the grey 2025 line and the green 2026 line have the same shape, peaking in summer and again in December, with 2026 higher everywhere](/tutorials/charts/ts-years.svg)

Both years show a summer peak and a December peak. That repeating pattern is **seasonality**, and you should always compare like with like: December with December, not December with November.

## Marking events

Time series often change because something happened: a price change, a marketing campaign, an outage. `ax.axvline` draws a vertical line at a date, and `ax.axvspan` shades a period. A short label explains it:

```python
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

rng = np.random.default_rng(8)
days = pd.date_range("2026-01-01", "2026-12-31", freq="D")
trend = np.linspace(100, 160, len(days))
weekend = np.where(days.dayofweek >= 5, 35, 0)
orders = pd.Series((trend + weekend + rng.normal(0, 15, len(days))).round(), index=days)
sale = (orders.index >= "2026-11-20") & (orders.index <= "2026-11-30")
orders[sale] += 60
weekly = orders.rolling(7).mean()

fig, ax = plt.subplots(figsize=(8, 3.5))
ax.plot(weekly.index, weekly, color="#047857", linewidth=2.2)
ax.axvspan(pd.Timestamp("2026-11-20"), pd.Timestamp("2026-11-30"), color="#fbbf24", alpha=0.3)
ax.text(pd.Timestamp("2026-11-18"), weekly.max(), "Big sale", ha="right", va="top")
ax.set_title("The November sale lifted orders for about two weeks")
ax.set_ylabel("Orders per day (7-day average)")
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig("ts-event.png")
print("average during sale:", orders[sale].mean().round(1))
print("average in the 11 days before:", orders["2026-11-09":"2026-11-19"].mean().round(1))
```

```text
average during sale: 221.2
average in the 11 days before: 152.5
```

![The smooth 7-day average line rises through the year, with a shaded yellow band in late November where the line jumps up and then falls back](/tutorials/charts/ts-event.svg)

Notice that the rolling average keeps the bump for a few days **after** the sale ended: each value still includes some sale days. Rolling averages always lag a little behind sudden changes.

## Common mistakes

- **Dates stored as text.** Convert with `pd.to_datetime` so the axis is spaced and labelled correctly.
- **Only the noisy daily line.** Add a rolling average, or resample to weeks or months.
- **Comparing different seasons.** Compare the same month across years, or use year-on-year growth.
- **Monthly totals across months of different lengths.** Use average per day when that matters.
- **Unexplained jumps.** Mark known events, so readers do not have to guess.

## Summary

- Use real dates (`pd.date_range`, `pd.to_datetime`) on the x-axis; Matplotlib then picks readable date ticks.
- `rolling(7).mean()` smooths daily noise and weekly cycles; draw it over a faint daily line.
- `resample("MS")` turns daily data into monthly totals or averages.
- Compare years by putting each on the same January-to-December axis.
- Shade or mark events with `axvspan` and `axvline`, and remember that rolling averages lag.
