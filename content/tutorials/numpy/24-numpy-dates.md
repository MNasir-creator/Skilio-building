---
title: Dates and times in NumPy
summary: Store dates with datetime64, do date arithmetic with timedelta64, build date ranges, pick units, extract weekdays, and count business days.
chapter: Applied NumPy
minutes: 10
quiz:
  - q: "What does `np.datetime64(\"2026-03-01\") + np.timedelta64(30, \"D\")` give?"
    kind: single
    options: ["2026-03-31", "2026-04-01", "An error"]
    correct: [0]
    explain: "March 1 plus 30 days is March 31."
  - q: "What is the result of subtracting two datetime64 values?"
    kind: single
    options: ["A datetime64", "A timedelta64 (a duration)", "An integer only"]
    correct: [1]
    explain: "The difference between two moments is a duration."
  - q: "Which call counts working days between two dates?"
    kind: single
    options: ["np.busday_count(start, end)", "np.workdays(start, end)", "(end - start).days"]
    correct: [0]
    explain: "busday_count skips weekends (and optional holidays)."
  - q: "How do you build daily dates for March 2026?"
    kind: single
    options: ["np.arange(\"2026-03-01\", \"2026-04-01\", dtype=\"datetime64[D]\")", "np.dates(2026, 3)", "np.linspace(\"2026-03-01\", \"2026-03-31\")"]
    correct: [0]
    explain: "arange works with dates when you give a datetime64 dtype; the end is excluded."
---
Dates appear in almost every dataset: order dates, sign-up dates, sensor timestamps. NumPy has a built-in date type, **datetime64**, that stores dates and times as numbers, so you can sort them, compare them and do arithmetic on whole arrays at once: "how many days since each customer's last order?" in one line. Pandas' date handling is built on the same type. This page covers the essentials; the Pandas dates and time series pages build on them.

## Creating dates

`np.datetime64` parses ISO-format strings (`YYYY-MM-DD`, optionally with a time):

```python
import numpy as np

d = np.datetime64("2026-03-15")
t = np.datetime64("2026-03-15T14:30")
print(d, d.dtype)
print(t, t.dtype)
dates = np.array(["2026-01-10", "2026-02-03", "2026-03-15"], dtype="datetime64[D]")
print(dates, dates.dtype)
```

```text
2026-03-15 datetime64[D]
2026-03-15T14:30 datetime64[m]
['2026-01-10' '2026-02-03' '2026-03-15'] datetime64[D]
```

The part in square brackets is the **unit**: `D` for days, `m` for minutes, `s` for seconds. NumPy picks the unit from the string, or you can set it with the dtype.

| Unit code | Meaning |
|---|---|
| `Y`, `M`, `W`, `D` | year, month, week, day |
| `h`, `m`, `s` | hour, minute, second |
| `ms`, `us`, `ns` | milli-, micro-, nanosecond |

Only use the ISO format `YYYY-MM-DD`. Formats such as `03/15/2026` are ambiguous and not accepted; parse them with Python's `datetime` or Pandas first.

## Durations: timedelta64

Subtracting two dates gives a **duration**, a `timedelta64`. Adding a duration to a date gives a new date:

```python
import numpy as np

start = np.datetime64("2026-03-01")
end = np.datetime64("2026-04-15")
gap = end - start
print(gap, gap.dtype)
print(gap.astype(int), "days")
print(start + np.timedelta64(30, "D"))
print(start + np.timedelta64(2, "W"))
print(np.datetime64("2026-03-01T09:00") + np.timedelta64(90, "m"))
```

```text
45 days timedelta64[D]
45 days
2026-03-31
2026-03-15
2026-03-01T10:30
```

Everything works on arrays, which is where NumPy dates shine:

```python
import numpy as np

last_order = np.array(["2026-02-20", "2026-03-28", "2026-01-05", "2026-03-30"], dtype="datetime64[D]")
today = np.datetime64("2026-04-01")
days_since = (today - last_order).astype(int)
print(days_since)
print("inactive for over 30 days:", np.flatnonzero(days_since > 30))
```

```text
[40  4 86  2]
inactive for over 30 days: [0 2]
```

Converting a `timedelta64[D]` to `int` gives the number of days; dividing by `np.timedelta64(1, "h")` gives hours, and so on:

```python
import numpy as np

shift = np.datetime64("2026-03-02T17:45") - np.datetime64("2026-03-02T09:15")
print(shift)
print(shift / np.timedelta64(1, "h"), "hours")
```

```text
510 minutes
8.5 hours
```

## Comparing and sorting

Dates compare and sort like numbers:

```python
import numpy as np

dates = np.array(["2026-03-15", "2026-01-10", "2026-02-03"], dtype="datetime64[D]")
print(np.sort(dates))
print(dates.min(), dates.max())
print(dates[dates >= np.datetime64("2026-02-01")])
```

```text
['2026-01-10' '2026-02-03' '2026-03-15']
2026-01-10 2026-03-15
['2026-03-15' '2026-02-03']
```

## Date ranges

`np.arange` builds evenly spaced dates. The end is excluded, as usual:

```python
import numpy as np

march = np.arange("2026-03-01", "2026-04-01", dtype="datetime64[D]")
print(len(march), march[:3], march[-1])
weeks = np.arange("2026-03-02", "2026-04-01", 7, dtype="datetime64[D]")
print(weeks)
months = np.arange("2026-01", "2026-07", dtype="datetime64[M]")
print(months)
```

```text
31 ['2026-03-01' '2026-03-02' '2026-03-03'] 2026-03-31
['2026-03-02' '2026-03-09' '2026-03-16' '2026-03-23' '2026-03-30']
['2026-01' '2026-02' '2026-03' '2026-04' '2026-05' '2026-06']
```

The last line uses the month unit, so each step is one calendar month regardless of its length.

## Changing the unit

Converting to a coarser unit **truncates**: a date becomes its month, a timestamp becomes its day. This is a quick way to group by month or day:

```python
import numpy as np

orders = np.array(["2026-01-03", "2026-01-28", "2026-02-14", "2026-03-02", "2026-03-30"], dtype="datetime64[D]")
revenue = np.array([15.0, 36.0, 60.0, 12.0, 25.0])
month = orders.astype("datetime64[M]")
print(month)
months, idx = np.unique(month, return_inverse=True)
print(months, np.bincount(idx, weights=revenue))
```

```text
['2026-01' '2026-01' '2026-02' '2026-03' '2026-03']
['2026-01' '2026-02' '2026-03'] [51. 60. 37.]
```

`np.unique` with `return_inverse=True` gives each order's month number, and `bincount` sums the revenue per month: a small "group by month" with pure NumPy.

Years, months and days can be extracted with arithmetic on the units:

```python
import numpy as np

dates = np.array(["2025-12-31", "2026-03-15"], dtype="datetime64[D]")
years = dates.astype("datetime64[Y]").astype(int) + 1970
months = dates.astype("datetime64[M]").astype(int) % 12 + 1
days = (dates - dates.astype("datetime64[M]")).astype(int) + 1
print(years, months, days)
```

```text
[2025 2026] [12  3] [31 15]
```

Internally, dates are counted from 1 January 1970, which explains the `+ 1970`. This is fiddly, which is one reason Pandas' `.dt.year` and `.dt.month` are popular.

## Weekdays and business days

NumPy has functions for working days (Monday to Friday by default):

```python
import numpy as np

dates = np.arange("2026-03-02", "2026-03-09", dtype="datetime64[D]")
weekday = (dates.astype("datetime64[D]").astype(int) - 4) % 7
names = np.array(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])
print(dates)
print(names[weekday])
print(np.is_busday(dates))
```

```text
['2026-03-02' '2026-03-03' '2026-03-04' '2026-03-05' '2026-03-06'
 '2026-03-07' '2026-03-08']
['Mon' 'Tue' 'Wed' 'Thu' 'Fri' 'Sat' 'Sun']
[ True  True  True  True  True False False]
```

1 January 1970 was a Thursday, so shifting the day count by 4 and taking the remainder after dividing by 7 gives 0 for Monday up to 6 for Sunday.

Count and step through business days, optionally skipping holidays:

```python
import numpy as np

holidays = ["2026-03-23"]
print(np.busday_count("2026-03-01", "2026-04-01"))
print(np.busday_count("2026-03-01", "2026-04-01", holidays=holidays))
print(np.busday_offset("2026-03-20", 1, roll="forward"))
print(np.busday_offset("2026-03-20", 1, roll="forward", holidays=holidays))
```

```text
22
21
2026-03-23
2026-03-24
```

March 2026 has 22 working days, or 21 with the holiday. One business day after Friday 20 March is Monday 23 March, or Tuesday 24 March if the Monday is a holiday: useful for due dates and delivery estimates.

## Missing dates: NaT

The date equivalent of `nan` is **NaT** ("not a time"). Like `nan`, it spreads through calculations and must be checked with `np.isnat`:

```python
import numpy as np

shipped = np.array(["2026-03-02", "NaT", "2026-03-05"], dtype="datetime64[D]")
ordered = np.array(["2026-03-01", "2026-03-01", "2026-03-01"], dtype="datetime64[D]")
delay = shipped - ordered
print(delay)
print("not shipped:", np.isnat(shipped).sum())
print("mean delay:", delay[~np.isnat(delay)].astype(int).mean(), "days")
```

```text
[    1 'NaT'     4]
not shipped: 1
mean delay: 2.5 days
```

## Common mistakes

- **Non-ISO date strings** such as `15/03/2026`: convert with Pandas or `datetime` first.
- **Mixing units without noticing**, for example days and seconds, which can change precision.
- **Forgetting that `arange` excludes the end date.**
- **Expecting `.year` or `.month` attributes**: NumPy arrays do not have them; use unit conversion or Pandas.
- **Ignoring `NaT`** in calculations.

## Summary

- `datetime64` stores dates and times with a unit such as `D` or `s`; use ISO strings.
- Subtracting dates gives `timedelta64` durations; adding durations gives new dates.
- Dates compare, sort and filter like numbers; `np.arange` builds date ranges.
- Converting to a coarser unit (`datetime64[M]`) truncates, which helps grouping.
- `np.is_busday`, `np.busday_count` and `np.busday_offset` handle working days; `NaT` marks missing dates.
