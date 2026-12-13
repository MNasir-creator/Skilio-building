`events` is a DataFrame with the columns `user` (text) and `minute` (a whole number: minutes since some start time). Rows are in no particular order, and the same minute can appear twice.

For each user, sort their events by time. A **new session** starts with the user's first event and whenever the gap since the **previous event** is **more than 30** minutes (a gap of exactly 30 stays in the same session).

Write `sessions(events)` that returns one row per session with the columns:

1. `user`
2. `session`: 1 for the user's first session, 2 for the next, and so on
3. `start`: the minute of the first event in the session
4. `end`: the minute of the last event in the session
5. `events`: the number of events in the session

Sort by `user`, then `session`. Do it with Pandas operations instead of a Python loop over the rows. The row index does not matter.

**Example**

| user | minute |
| --- | --- |
| ana | 0 |
| ana | 20 |
| ana | 100 |
| bo | 5 |
| ana | 50 |

```python
sessions(events)
#   user  session  start  end  events
# 0  ana        1      0   50       3
# 1  ana        2    100  100       1
# 2   bo        1      5    5       1
```
