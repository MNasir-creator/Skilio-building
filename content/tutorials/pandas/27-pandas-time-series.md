---
title: Time series - resampling and rolling windows
summary: Work with data over time - a date index, slicing by date, resample to days, weeks and months, rolling averages, shift and percentage change, and filling gaps in dates.
chapter: Analysis
minutes: 13
quiz:
  - q: "What does `df.resample(\"MS\").sum()` do with a date index?"
    kind: single
    options: ["Sorts by month", "Adds up the values for each calendar month", "Picks one random day per month"]
    correct: [1]
    explain: "resample groups rows into time buckets (here months, labelled by their start) and aggregates each bucket."
  - q: "What does `rolling(7).mean()` give for daily data?"
    kind: single
    options: ["The mean of the whole column", "A 7-day moving average", "Every 7th value"]
    correct: [1]
    explain: "Each value is the average of that day and the 6 days before it."
  - q: "Why are the first values of a rolling(7) average NaN?"
    kind: single
    options: ["A bug", "There are not yet 7 values to average", "The data is not sorted"]
    correct: [1]
    explain: "The window needs 7 values; min_periods lets it start earlier."
  - q: "What does `pct_change()` calculate?"
    kind: single
    options: ["The share of the total", "The percentage change from the previous row", "The percentile"]
    correct: [1]
    explain: "(this value / previous value) - 1, e.g. 0.1 for +10%."
  - q: "With a date index, what does `df.loc[\"2026-03\"]` return?"
    kind: single
    options: ["An error", "All rows in March 2026", "The row for 3 March"]
    correct: [1]
    explain: "Partial date strings select whole periods."
---
Sales per day, visitors per hour, temperatures per minute, share prices per second: a great deal of real data is a **time series**, values recorded over time. Questions about it sound like "what is the weekly trend?", "how did this month compare with last month?" and "smooth out the daily noise so I can see the direction". Pandas was originally built for financial time series, so it has excellent tools for exactly these questions. This page builds on the dates page: you should be comfortable with `pd.to_datetime` and the `.dt` accessor.

## A date index

Time series tools work best when the dates are the **index**. Here are 30 days of visits to a learning site, with a weekly pattern and a slow upward trend:

```python
import pandas as pd

dates = pd.date_range("2026-03-01", periods=30, freq="D")
visits = [100 + day * 2 + (25 if date.dayofweek >= 5 else 0) for day, date in enumerate(dates)]
traffic = pd.DataFrame({"visits": visits}, index=dates)
traffic.index.name = "date"
print(traffic.head(8))
print(traffic.index.min(), "to", traffic.index.max())
```

```text
            visits
date              
2026-03-01     125
2026-03-02     102
2026-03-03     104
2026-03-04     106
2026-03-05     108
2026-03-06     110
2026-03-07     137
2026-03-08     139
2026-03-01 00:00:00 to 2026-03-30 00:00:00
```

`pd.date_range` creates evenly spaced dates; `freq="D"` means daily. Weekends (day of week 5 and 6) get extra visits here.

If your dates are in a column, as they usually are after reading a file, convert and move them into the index:

```python
import pandas as pd

raw = pd.DataFrame({"date": ["2026-03-02", "2026-03-01", "2026-03-03"], "visits": [104, 100, 106]})
raw["date"] = pd.to_datetime(raw["date"])
ts = raw.set_index("date").sort_index()
print(ts)
```

```text
            visits
date              
2026-03-01     100
2026-03-02     104
2026-03-03     106
```

Always `sort_index()`: many time tools assume the dates are in order.

## Selecting by date

With a date index, `loc` accepts date strings, including **partial** ones:

```python
import pandas as pd

dates = pd.date_range("2026-03-01", periods=60, freq="D")
ts = pd.DataFrame({"visits": range(100, 160)}, index=dates)
print(ts.loc["2026-03-05"])
print(ts.loc["2026-03-28":"2026-04-02"])
print(len(ts.loc["2026-04"]), "days in April")
```

```text
visits    104
Name: 2026-03-05 00:00:00, dtype: int64
            visits
2026-03-28     127
2026-03-29     128
2026-03-30     129
2026-03-31     130
2026-04-01     131
2026-04-02     132
29 days in April
```

`"2026-04"` selects the whole month, and a slice between two dates includes **both** ends.

## Resampling: changing the time unit

`resample` is `groupby` for time. It groups rows into regular buckets (weeks, months, hours) and aggregates each one:

```python
import pandas as pd

dates = pd.date_range("2026-03-01", periods=30, freq="D")
visits = [100 + day * 2 + (25 if date.dayofweek >= 5 else 0) for day, date in enumerate(dates)]
traffic = pd.DataFrame({"visits": visits}, index=dates)
weekly = traffic.resample("W-SUN").sum()
print(weekly)
print(traffic.resample("W-SUN")["visits"].agg(["sum", "mean", "max"]).round(1))
```

```text
            visits
2026-03-01     125
2026-03-08     806
2026-03-15     904
2026-03-22    1002
2026-03-29    1100
2026-04-05     158
             sum   mean  max
2026-03-01   125  125.0  125
2026-03-08   806  115.1  139
2026-03-15   904  129.1  153
2026-03-22  1002  143.1  167
2026-03-29  1100  157.1  181
2026-04-05   158  158.0  158
```

`"W-SUN"` means weeks ending on Sunday, each labelled with its last day. Notice the first and last "weeks" hold only one day each, so their totals are not comparable with full weeks: a classic trap when reporting.

Common frequency codes:

| Code | Bucket |
|---|---|
| `"h"` | hour |
| `"D"` | day |
| `"W-MON"`, `"W-SUN"` | week ending on that day |
| `"MS"` / `"ME"` | month, labelled by start / end |
| `"QS"` / `"QE"` | quarter |
| `"YS"` / `"YE"` | year |

### Monthly totals from individual orders

Resampling also works on irregular data, such as individual orders at random times:

```python
import pandas as pd

orders = pd.DataFrame({
    "time": pd.to_datetime(["2026-01-03 10:15", "2026-01-20 16:40", "2026-02-02 09:05",
                            "2026-02-14 12:00", "2026-02-14 18:30", "2026-04-07 11:20"]),
    "revenue": [15.0, 36.0, 60.0, 12.0, 18.0, 25.0],
}).set_index("time")
monthly = orders.resample("MS")["revenue"].agg(["count", "sum"])
print(monthly)
```

```text
            count   sum
time                   
2026-01-01      2  51.0
2026-02-01      3  90.0
2026-03-01      0   0.0
2026-04-01      1  25.0
```

March had no orders, yet it still appears with a count of 0. Unlike `groupby`, `resample` produces **every** period in the range, so gaps are visible instead of silently missing.

### Without a date index

If you prefer to keep the dates as a column, `resample(on=...)` or `groupby(pd.Grouper(...))` do the same job:

```python
import pandas as pd

orders = pd.DataFrame({
    "time": pd.to_datetime(["2026-01-03", "2026-01-20", "2026-02-02", "2026-02-14"]),
    "city": ["Lahore", "Karachi", "Lahore", "Lahore"],
    "revenue": [15.0, 36.0, 60.0, 12.0],
})
print(orders.resample("MS", on="time")["revenue"].sum())
print(orders.groupby([pd.Grouper(key="time", freq="MS"), "city"])["revenue"].sum())
```

```text
time
2026-01-01    51.0
2026-02-01    72.0
Freq: MS, Name: revenue, dtype: float64
time        city   
2026-01-01  Karachi    36.0
            Lahore     15.0
2026-02-01  Lahore     72.0
Name: revenue, dtype: float64
```

The second form groups by month **and** city at the same time.

## Rolling windows: smoothing noise

Daily numbers jump around. A **moving average** replaces each value with the average of the last few, which reveals the trend:

```python
import pandas as pd

dates = pd.date_range("2026-03-01", periods=14, freq="D")
visits = [100 + day * 2 + (25 if date.dayofweek >= 5 else 0) for day, date in enumerate(dates)]
traffic = pd.DataFrame({"visits": visits}, index=dates)
traffic["avg_7d"] = traffic["visits"].rolling(7).mean().round(1)
print(traffic)
```

```text
            visits  avg_7d
2026-03-01     125     NaN
2026-03-02     102     NaN
2026-03-03     104     NaN
2026-03-04     106     NaN
2026-03-05     108     NaN
2026-03-06     110     NaN
2026-03-07     137   113.1
2026-03-08     139   115.1
2026-03-09     116   117.1
2026-03-10     118   119.1
2026-03-11     120   121.1
2026-03-12     122   123.1
2026-03-13     124   125.1
2026-03-14     151   127.1
```

The first six rows are `NaN` because a 7-day window needs seven values. After that, the weekend bumps disappear and the steady rise of 2 visits a day is clear. A 7-day window is the usual choice for daily data, because it always contains exactly one of each weekday.

Useful options:

```python
import pandas as pd

s = pd.Series([10, 12, 11, 30, 13, 12], index=pd.date_range("2026-03-01", periods=6))
print(s.rolling(3, min_periods=1).mean().round(1).tolist())
print(s.rolling(3, center=True).median().tolist())
print(s.rolling("3D").sum().tolist())
print(s.expanding().max().tolist())
```

```text
[10.0, 11.0, 11.0, 17.7, 18.0, 18.3]
[nan, 11.0, 12.0, 13.0, 13.0, nan]
[10.0, 22.0, 33.0, 53.0, 54.0, 55.0]
[10.0, 12.0, 12.0, 30.0, 30.0, 30.0]
```

- `min_periods=1` starts averaging as soon as there is one value.
- `center=True` puts the window around each point; a rolling **median** ignores the one-day spike of 30.
- A time window such as `"3D"` covers three calendar days, which handles missing days correctly.
- `expanding()` grows from the start: a running maximum, total or average.

## Comparing with earlier periods: shift and pct_change

`shift` moves values down by a number of rows, lining each row up with an earlier one:

```python
import pandas as pd

monthly = pd.DataFrame(
    {"revenue": [1200, 1350, 1290, 1600]},
    index=pd.date_range("2026-01-01", periods=4, freq="MS"),
)
monthly["previous"] = monthly["revenue"].shift(1)
monthly["change"] = monthly["revenue"].diff()
monthly["change_pct"] = (monthly["revenue"].pct_change() * 100).round(1)
print(monthly)
```

```text
            revenue  previous  change  change_pct
2026-01-01     1200       NaN     NaN         NaN
2026-02-01     1350    1200.0   150.0        12.5
2026-03-01     1290    1350.0   -60.0        -4.4
2026-04-01     1600    1290.0   310.0        24.0
```

- `shift(1)` puts last month's value on this month's row.
- `diff()` is the difference from the previous row.
- `pct_change()` is the relative change: Feb was 12.5% up on Jan.

For "same week last year" comparisons, shift by the matching number of periods, for example `shift(52)` on weekly data or `shift(12)` on monthly data.

## Missing dates

Real data has gaps: no orders on a holiday, a sensor offline for a few hours. `asfreq` puts every expected date back, so gaps become visible, and then you decide how to fill them:

```python
import pandas as pd

readings = pd.Series(
    [20.0, 21.0, 24.0, 23.0],
    index=pd.to_datetime(["2026-03-01", "2026-03-02", "2026-03-05", "2026-03-06"]),
)
full = readings.asfreq("D")
print(full)
print(full.interpolate().tolist())
print(full.ffill().tolist())
print(full.fillna(0).tolist())
```

```text
2026-03-01    20.0
2026-03-02    21.0
2026-03-03     NaN
2026-03-04     NaN
2026-03-05    24.0
2026-03-06    23.0
Freq: D, dtype: float64
[20.0, 21.0, 22.0, 23.0, 24.0, 23.0]
[20.0, 21.0, 21.0, 21.0, 24.0, 23.0]
[20.0, 21.0, 0.0, 0.0, 24.0, 23.0]
```

Choose the filling method by meaning:

- **Measurements** such as temperature: `interpolate()` draws a straight line between known values.
- **States** such as a price that stays until it changes: `ffill()` carries the last value forward.
- **Counts** such as sales: a missing day often really means 0, so `fillna(0)`.

## A complete example: weekly report

```python
import pandas as pd

dates = pd.date_range("2026-03-02", periods=28, freq="D")
visits = [100 + day * 2 + (25 if date.dayofweek >= 5 else 0) for day, date in enumerate(dates)]
traffic = pd.DataFrame({"visits": visits}, index=dates)
report = traffic.resample("W-SUN")["visits"].agg(days="count", total="sum", daily_avg="mean")
report["growth_pct"] = (report["total"].pct_change() * 100).round(1)
report.index = report.index.strftime("week to %d %b")
print(report.round(1))
```

```text
                days  total  daily_avg  growth_pct
week to 08 Mar     7    792      113.1         NaN
week to 15 Mar     7    890      127.1        12.4
week to 22 Mar     7    988      141.1        11.0
week to 29 Mar     7   1086      155.1         9.9
```

Starting on a Monday gives four full weeks, so the totals are fair to compare, and growth is reported week on week.

## Common mistakes

- **Dates stored as text**, so `resample` and date slicing fail. Convert with `pd.to_datetime`.
- **Unsorted dates**, which break slicing and rolling windows. Call `sort_index()`.
- **Comparing partial periods** (a 2-day week against a 7-day week).
- **Rolling windows over missing days** counted by rows: use a time window like `"7D"` or fill the dates first.
- **Filling every gap with 0**, which is wrong for measurements such as temperature.

## Summary

- Put dates in a sorted `DatetimeIndex`; select periods with `loc` and partial date strings.
- `resample(freq).agg(...)` changes the time unit and shows empty periods.
- `rolling(n).mean()` smooths noise; `expanding()` gives running totals and maxima.
- `shift`, `diff` and `pct_change` compare each period with earlier ones.
- `asfreq` reveals missing dates; fill them with `interpolate`, `ffill` or `0` depending on what the values mean.
