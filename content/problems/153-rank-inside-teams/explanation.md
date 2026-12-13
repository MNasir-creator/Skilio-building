## What the problem asks

"Top N per group" with ties handled properly: the best players of each team, the kind of query used for leaderboards and "best sellers per category".

## Ranking inside groups

`out.groupby("team")["points"].rank(...)` ranks the points **separately inside each team** and returns a Series aligned with the original rows, so we can store it directly as a new column.

## The `method` argument decides how ties are ranked

For points `50, 30, 30, 10`:

| method | ranks |
| --- | --- |
| `"min"` | 1, 2, 2, 4 |
| `"dense"` | 1, 2, 2, 3 |
| `"first"` | 1, 2, 3, 4 (ties by order of appearance) |
| `"average"` (default) | 1, 2.5, 2.5, 4 |

We need `"dense"`, with `ascending=False` so the highest points get rank 1. `rank` returns floats, so `.astype(int)` makes them whole numbers.

## Filtering and sorting

A boolean filter `out[out["rank"] <= top]` keeps the top ranks, then `sort_values(["team", "rank", "player"])` gives the required order.

## Walk through an example

Red: 50 → 1, 30 → 2, 30 → 2, 10 → 3. Blue: 20 → 1. With `top = 2`, Dana (rank 3) is dropped.

## Common mistakes

- Ranking over the whole table instead of per team.
- The default `"average"` method (gives 2.5).
- `"min"` instead of `"dense"` (skips numbers after ties).
- `nlargest` per group cuts ties arbitrarily.

## Full solution

```python
import pandas as pd


def rank_in_team(scores, top):
    out = scores.copy()
    out["rank"] = out.groupby("team")["points"].rank(method="dense", ascending=False).astype(int)
    out = out[out["rank"] <= top]
    out = out.sort_values(["team", "rank", "player"])
    return out[["team", "player", "points", "rank"]].reset_index(drop=True)
```

## How fast is it?

- **Time:** O(n log n).
- **Extra memory:** O(n).
