`results` is a DataFrame with the columns `student` (text) and `score` (a number, but some scores are **missing**). Write `fill_scores(results)` that returns a DataFrame with the same columns and rows, where every missing score is replaced by the **average of the scores that are present**, rounded to 2 decimals.

If no score is present at all, fill the missing ones with `0`. The original DataFrame must not be changed. Answers within `0.000001` count as correct, and the row index does not matter.

**Example**

| student | score |
| --- | --- |
| Ana | 80 |
| Bilal | *(missing)* |
| Chen | 91 |
| Dana | *(missing)* |

```python
fill_scores(results)
#   student  score
# 0     Ana   80.0
# 1   Bilal   85.5
# 2    Chen   91.0
# 3    Dana   85.5
```
