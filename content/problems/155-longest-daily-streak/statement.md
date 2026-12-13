`activity` is a DataFrame with the columns `user` (text) and `date` (text like `"2024-03-15"`): one row each time a user was active. A user can be active several times on the same day.

A **streak** is a run of **consecutive calendar days** on which the user was active. Write `longest_streaks(activity)` that returns one row per user with the columns:

1. `user`
2. `days`: the length of their longest streak
3. `start`: the first day of that streak (text, same format)
4. `end`: the last day of that streak (text)

If a user has several streaks of the same longest length, report the **earliest** one. Sort by `days` from high to low, then by `user`. The row index does not matter.

**Example**

| user | date |
| --- | --- |
| ana | 2024-01-01 |
| ana | 2024-01-02 |
| ana | 2024-01-02 |
| ana | 2024-01-05 |
| bo | 2024-02-28 |
| bo | 2024-02-29 |
| bo | 2024-03-01 |

```python
longest_streaks(activity)
#   user  days       start         end
# 0   bo     3  2024-02-28  2024-03-01
# 1  ana     2  2024-01-01  2024-01-02
```
