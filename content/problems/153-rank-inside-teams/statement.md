`scores` is a DataFrame with the columns `team`, `player` (both text) and `points` (a whole number; each player appears once). Write `rank_in_team(scores, top)` that:

1. ranks the players **inside each team** by points, highest first, using a **dense** rank: equal points share a rank, and the next different score gets the next number (`1, 2, 2, 3`, not `1, 2, 2, 4`);
2. keeps only the rows with rank `<= top`;
3. returns the columns `team`, `player`, `points`, `rank` (rank as a whole number), sorted by `team`, then `rank`, then `player`.

The row index does not matter.

**Example**

| team | player | points |
| --- | --- | --- |
| Red | Ana | 30 |
| Red | Bilal | 50 |
| Red | Chen | 30 |
| Red | Dana | 10 |
| Blue | Eli | 20 |

```python
rank_in_team(scores, 2)
#    team player  points  rank
# 0  Blue    Eli      20     1
# 1   Red  Bilal      50     1
# 2   Red    Ana      30     2
# 3   Red   Chen      30     2
```
