## What the problem asks

Build a clean daily time series: one row per day (no gaps), plus a smoothed **rolling average**. This is exactly how dashboards show trends.

## Step 1: real dates and daily totals

`pd.to_datetime` turns the text into real dates, so Pandas can work with calendar days. Then `groupby("date")["visitors"].sum()` gives one total per day.

## Step 2: fill the missing days

`pd.date_range(first, last, freq="D")` lists **every** day between the two dates (it knows month lengths and leap years). `reindex(days, fill_value=0)` lines the totals up with that list and writes 0 where a day is missing.

This step matters: without it, the rolling average would treat "Jan 1, Jan 3" as neighbouring days.

## Step 3: rolling average

`daily.rolling(3, min_periods=1).mean()` looks at a moving window of 3 rows (today and the 2 days before). `min_periods=1` allows smaller windows at the start, so the first rows are not `NaN`. Then `.round(2)`.

## Step 4: format

`days.strftime("%Y-%m-%d")` turns the dates back into text. `.to_numpy()` takes the plain values so they line up by position in the new DataFrame.

## Walk through an example

Daily totals: Jan 1 → 10, Jan 2 → 0 (missing), Jan 3 → 20 + 10 = 30, Jan 4 → 6.

| day | window | avg_3 |
| --- | --- | --- |
| Jan 1 | 10 | 10.00 |
| Jan 2 | 10, 0 | 5.00 |
| Jan 3 | 10, 0, 30 | 13.33 |
| Jan 4 | 0, 30, 6 | 12.00 |

## Common mistakes

- Skipping the missing days (the window then covers the wrong dates).
- Forgetting to add up repeated dates.
- Leaving `NaN` in the first two rows.

## Full solution

```python
import pandas as pd


def visitor_trend(visits):
    daily = visits.assign(date=pd.to_datetime(visits["date"])).groupby("date")["visitors"].sum()
    days = pd.date_range(daily.index.min(), daily.index.max(), freq="D")
    daily = daily.reindex(days, fill_value=0)
    out = pd.DataFrame({
        "date": days.strftime("%Y-%m-%d"),
        "visitors": daily.to_numpy(),
        "avg_3": daily.rolling(3, min_periods=1).mean().round(2).to_numpy(),
    })
    return out
```

## How fast is it?

- **Time:** O(n log n + number of days).
- **Extra memory:** O(number of days).
