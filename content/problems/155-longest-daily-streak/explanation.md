## What the problem asks

Streaks ("you practised 12 days in a row!") are a classic product metric. The challenge is finding runs of consecutive days with column operations instead of a loop.

## The key trick: date minus position is constant inside a streak

Take one user's **distinct** active days, sorted, and number them 0, 1, 2, ... (`groupby("user").cumcount()`). Now subtract that number of days from each date:

| day | position | day − position |
| --- | --- | --- |
| Jan 1 | 0 | Jan 1 |
| Jan 2 | 1 | Jan 1 |
| Jan 5 | 2 | Jan 3 |

Inside a streak, the date and the position both go up by 1 each row, so `day − position` stays the **same**. When there is a gap, the date jumps by more than 1 and the key changes. So `(user, key)` identifies each streak.

## Steps

1. Convert to real dates, drop duplicate `(user, day)` pairs (two visits on the same day count once), and sort.
2. Compute `key = day − position days` with `pd.to_timedelta(position, unit="D")`.
3. Group by `(user, key)` and aggregate: size (length), min (start), max (end).
4. Per user, keep the longest streak, with the earliest start for ties: sort by user, length desc, start asc, then `drop_duplicates("user", keep="first")`.
5. Format the dates as text and sort the final table.

Real dates matter: "2024-02-28 → 2024-02-29 → 2024-03-01" is a streak because 2024 is a leap year, and `Timedelta` arithmetic handles that.

## Common mistakes

- Not removing same-day duplicates (the positions would no longer match the days).
- Comparing date **strings** to find consecutive days.
- Picking the latest streak when lengths tie.

## Full solution

```python
import pandas as pd


def longest_streaks(activity):
    days = activity.assign(day=pd.to_datetime(activity["date"]))[["user", "day"]]
    days = days.drop_duplicates().sort_values(["user", "day"]).reset_index(drop=True)
    position = days.groupby("user").cumcount()
    days["key"] = days["day"] - pd.to_timedelta(position, unit="D")
    runs = days.groupby(["user", "key"]).agg(
        days=("day", "size"), start=("day", "min"), end=("day", "max"),
    ).reset_index()
    runs = runs.sort_values(["user", "days", "start"], ascending=[True, False, True])
    best = runs.drop_duplicates("user", keep="first").copy()
    best["start"] = best["start"].dt.strftime("%Y-%m-%d")
    best["end"] = best["end"].dt.strftime("%Y-%m-%d")
    best = best.sort_values(["days", "user"], ascending=[False, True])
    return best[["user", "days", "start", "end"]].reset_index(drop=True)
```

## How fast is it?

- **Time:** O(n log n).
- **Extra memory:** O(n).
