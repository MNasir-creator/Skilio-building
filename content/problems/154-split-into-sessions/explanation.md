## What the problem asks

Sessionisation is a classic analytics task: turn raw click or log events into visits. The rule "a gap of more than 30 minutes starts a new session" is used by many web analytics tools.

## The idea: mark session starts, then count them up

The pattern **"flag the starts, then cumulative sum"** turns a row-by-row rule into whole-column operations.

1. **Sort** by user and minute.
2. **Gap to the previous event of the same user:** `groupby("user")["minute"].diff()`. `diff` subtracts the previous row, and doing it per group means a user's first event has no previous row and gets `NaN`.
3. **Flag the starts:** a row starts a session if its gap is `NaN` (the user's first event) or bigger than 30.
4. **Number the sessions:** the running total of the flags (`cumsum`) **per user** gives 1 for rows in the first session, 2 for rows in the second, and so on.
5. **Summarise** each `(user, session)` group with named aggregation:

```python
.agg(start=("minute", "min"), end=("minute", "max"), events=("minute", "size"))
```

## Walk through an example

Ana sorted: 0, 20, 50, 100.

| minute | gap | new? | session |
| --- | --- | --- | --- |
| 0 | NaN | yes | 1 |
| 20 | 20 | no | 1 |
| 50 | 30 | no (not more than 30) | 1 |
| 100 | 50 | yes | 2 |

## Common mistakes

- `diff()` on the whole column (the first event of the next user would compare with the previous user).
- Using `>= 30` instead of `> 30`.
- Not sorting first: gaps between unsorted rows mean nothing.

## Full solution

```python
import pandas as pd


def sessions(events):
    ev = events.sort_values(["user", "minute"]).reset_index(drop=True)
    gap = ev.groupby("user")["minute"].diff()
    new_session = gap.isna() | (gap > 30)
    ev["session"] = new_session.astype(int).groupby(ev["user"]).cumsum()
    out = ev.groupby(["user", "session"]).agg(
        start=("minute", "min"), end=("minute", "max"), events=("minute", "size"),
    ).reset_index()
    return out.sort_values(["user", "session"]).reset_index(drop=True)
```

## How fast is it?

- **Time:** O(n log n) for the sort.
- **Extra memory:** O(n).
