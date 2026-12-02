---
title: Working with dates
summary: Parse dates with to_datetime, read their parts with .dt, calculate durations, filter by date ranges and group by month or weekday.
chapter: Cleaning data
minutes: 12
quiz:
  - q: "Which accessor gives the parts of a datetime column, such as the month?"
    kind: single
    options: [".str", ".dt", ".date", ".time"]
    correct: [1]
    explain: "df[\"date\"].dt.month, .dt.year, .dt.day_name() and so on."
  - q: "Why pass `format=\"%d/%m/%Y\"` to to_datetime?"
    kind: single
    options: ["To make it slower", "So 01/12/2026 is read as 1 December, not 12 January", "It is required for every date"]
    correct: [1]
    explain: "An explicit format removes ambiguity between day-first and month-first dates."
  - q: "What is the result of subtracting two datetime columns?"
    kind: single
    options: ["A number of days", "A timedelta column (durations)", "An error"]
    correct: [1]
    explain: "Use .dt.days to turn the durations into whole days."
  - q: "How do you add 30 days to every date in a column?"
    kind: single
    options: ["df[\"d\"] + 30", "df[\"d\"] + pd.Timedelta(days=30)", "df[\"d\"].add_days(30)"]
    correct: [1]
    explain: "Add a Timedelta (or pd.DateOffset for months)."
  - q: "What does `df[\"d\"].dt.to_period(\"M\")` produce?"
    kind: single
    options: ["The month number", "A year-month period such as 2026-12, ideal for grouping", "The last day of the month"]
    correct: [1]
    explain: "Periods represent whole months (or weeks, quarters), perfect for monthly reports."
---
Dates are central to most business data: when an order was placed, when a subscription started, when a sensor reading was taken. Questions like "sales per month", "average delivery time" or "which weekday is busiest" all depend on dates being real **datetime** values, not text. Pandas has excellent date support: it parses many formats, exposes every part of a date through the `.dt` accessor, and makes durations and date ranges easy. This page covers what you need for everyday analysis; the time series page goes further.

## From text to datetime

`pd.to_datetime` turns text into datetime values:

```python
import pandas as pd

orders = pd.DataFrame({
    "order": [1, 2, 3, 4],
    "ordered": ["2026-11-28", "2026-12-01", "2026-12-06", "2027-01-15"],
    "delivered": ["2026-12-02", "2026-12-03", "2026-12-12", "2027-01-18"],
})
orders["ordered"] = pd.to_datetime(orders["ordered"])
orders["delivered"] = pd.to_datetime(orders["delivered"])
print(orders.dtypes)
```

```text
order                 int64
ordered      datetime64[us]
delivered    datetime64[us]
dtype: object
```

ISO format (year-month-day) is read without help. For other formats, give the format explicitly. This matters because `01/12/2026` means 1 December in most of the world but 12 January in the United States:

```python
import pandas as pd

raw = pd.Series(["01/12/2026", "15/12/2026"])
print(pd.to_datetime(raw, format="%d/%m/%Y").tolist())
print(pd.to_datetime(pd.Series(["Dec 5, 2026", "Jan 20, 2027"]), format="%b %d, %Y").tolist())
```

```text
[Timestamp('2026-12-01 00:00:00'), Timestamp('2026-12-15 00:00:00')]
[Timestamp('2026-12-05 00:00:00'), Timestamp('2027-01-20 00:00:00')]
```

The format codes are the same as in Python's `strftime` (see the Python dates page). With `errors="coerce"`, values that do not match become `NaT` ("not a time"), Pandas' missing date.

## Date parts with .dt

Once a column is datetime, `.dt` gives its parts:

```python
import pandas as pd

d = pd.Series(pd.to_datetime(["2026-11-28", "2026-12-01", "2026-12-06", "2027-01-15"]))
parts = pd.DataFrame({
    "date": d,
    "year": d.dt.year,
    "month": d.dt.month,
    "day": d.dt.day,
    "weekday": d.dt.day_name(),
    "week": d.dt.isocalendar().week,
    "quarter": d.dt.quarter,
})
print(parts)
```

```text
        date  year  month  day   weekday  week  quarter
0 2026-11-28  2026     11   28  Saturday    48        4
1 2026-12-01  2026     12    1   Tuesday    49        4
2 2026-12-06  2026     12    6    Sunday    49        4
3 2027-01-15  2027      1   15    Friday     2        1
```

`dt.dayofweek` gives 0 for Monday to 6 for Sunday, which makes a weekend flag easy: `d.dt.dayofweek >= 5`.

## Durations

Subtracting dates gives **timedeltas** (durations). `.dt.days` converts them to whole days:

```python
import pandas as pd

orders = pd.DataFrame({
    "ordered": pd.to_datetime(["2026-11-28", "2026-12-01", "2026-12-06", "2027-01-15"]),
    "delivered": pd.to_datetime(["2026-12-02", "2026-12-03", "2026-12-12", "2027-01-18"]),
})
orders["delivery_days"] = (orders["delivered"] - orders["ordered"]).dt.days
print(orders)
print("average:", orders["delivery_days"].mean(), "days")
```

```text
     ordered  delivered  delivery_days
0 2026-11-28 2026-12-02              4
1 2026-12-01 2026-12-03              2
2 2026-12-06 2026-12-12              6
3 2027-01-15 2027-01-18              3
average: 3.75 days
```

Adding a fixed duration uses `pd.Timedelta`; adding calendar months uses `pd.DateOffset`, which knows that months have different lengths:

```python
import pandas as pd

start = pd.Series(pd.to_datetime(["2026-01-31", "2026-12-01"]))
print((start + pd.Timedelta(days=30)).dt.date.tolist())
print((start + pd.DateOffset(months=1)).dt.date.tolist())
```

```text
[datetime.date(2026, 3, 2), datetime.date(2026, 12, 31)]
[datetime.date(2026, 2, 28), datetime.date(2027, 1, 1)]
```

## Filtering by date

Datetime columns compare naturally with date strings:

```python
import pandas as pd

orders = pd.DataFrame({
    "order": [1, 2, 3, 4],
    "ordered": pd.to_datetime(["2026-11-28", "2026-12-01", "2026-12-06", "2027-01-15"]),
})
december = orders[(orders["ordered"] >= "2026-12-01") & (orders["ordered"] < "2027-01-01")]
print(december)
print(orders[orders["ordered"].dt.month == 12]["order"].tolist())
print(orders[orders["ordered"].between("2026-11-30", "2026-12-31")]["order"].tolist())
```

```text
   order    ordered
1      2 2026-12-01
2      3 2026-12-06
[2, 3]
[2, 3]
```

Using "on or after the 1st and before the 1st of next month" avoids surprises with times of day.

## Grouping by month, week or weekday

Monthly reports are one of the most common tasks in analysis. `dt.to_period("M")` turns each date into its year-month, which groups perfectly:

```python
import pandas as pd

sales = pd.DataFrame({
    "date": pd.to_datetime(["2026-11-03", "2026-11-20", "2026-12-01", "2026-12-15", "2026-12-28", "2027-01-04"]),
    "revenue": [120, 80, 200, 150, 90, 60],
})
monthly = sales.groupby(sales["date"].dt.to_period("M"))["revenue"].sum()
print(monthly)
by_weekday = sales.groupby(sales["date"].dt.day_name())["revenue"].sum()
print(by_weekday.sort_values(ascending=False))
```

```text
date
2026-11    200
2026-12    440
2027-01     60
Freq: M, Name: revenue, dtype: int64
date
Tuesday    470
Monday     150
Friday      80
Name: revenue, dtype: int64
```

Use `"W"` for weeks and `"Q"` for quarters. The time series page shows `resample`, which does the same on a date index and also fills in empty periods.

## Ranges of dates

`pd.date_range` creates a sequence of dates, useful for building calendars or checking for missing days:

```python
import pandas as pd

print(pd.date_range("2026-12-01", periods=4, freq="D").date.tolist())
print(pd.date_range("2026-12-01", "2027-03-01", freq="MS").date.tolist())
logged = pd.to_datetime(["2026-12-01", "2026-12-02", "2026-12-04"])
all_days = pd.date_range("2026-12-01", "2026-12-04", freq="D")
print(all_days.difference(logged).date.tolist())
```

```text
[datetime.date(2026, 12, 1), datetime.date(2026, 12, 2), datetime.date(2026, 12, 3), datetime.date(2026, 12, 4)]
[datetime.date(2026, 12, 1), datetime.date(2027, 1, 1), datetime.date(2027, 2, 1), datetime.date(2027, 3, 1)]
[datetime.date(2026, 12, 3)]
```

`"MS"` means "month start". The last line finds the day with no log entry.

## Formatting dates as text

For reports, turn dates back into readable text with `dt.strftime`:

```python
import pandas as pd

d = pd.Series(pd.to_datetime(["2026-12-01", "2027-01-15"]))
print(d.dt.strftime("%d %b %Y").tolist())
print(d.dt.strftime("%A, %d %B").tolist())
```

```text
['01 Dec 2026', '15 Jan 2027']
['Tuesday, 01 December', 'Friday, 15 January']
```

Only do this at the very end: once a date is text, you lose sorting and date maths.

## Time zones

Timestamps from servers are often in UTC. `tz_localize` says which zone a naive time is in, and `tz_convert` changes it:

```python
import pandas as pd

utc = pd.Series(pd.to_datetime(["2026-12-01 09:00", "2026-12-01 18:30"])).dt.tz_localize("UTC")
local = utc.dt.tz_convert("Asia/Karachi")
print(local.dt.strftime("%Y-%m-%d %H:%M %Z").tolist())
```

```text
['2026-12-01 14:00 PKT', '2026-12-01 23:30 PKT']
```

## Common mistakes

- **Leaving dates as text**, so sorting and maths behave strangely. Check `dtypes`.
- **Not giving a format** for day-first dates, which can silently swap days and months.
- **Adding plain numbers to dates.** Use `pd.Timedelta` or `pd.DateOffset`.
- **Formatting dates as text too early**, losing date features.

## Summary

- `pd.to_datetime(col, format=..., errors="coerce")` parses dates; `NaT` marks missing ones.
- `.dt` gives parts: `year`, `month`, `day`, `day_name()`, `quarter`, `dayofweek`.
- Subtracting dates gives durations; `.dt.days` turns them into numbers.
- Add `pd.Timedelta(days=n)` or `pd.DateOffset(months=n)`.
- Filter with comparisons; group with `dt.to_period("M")` or `day_name()`.
- `date_range` builds calendars; `strftime` formats for reports; `tz_localize`/`tz_convert` handle zones.
