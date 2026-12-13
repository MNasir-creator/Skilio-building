`visits` is a DataFrame with the columns `date` (text like `"2024-03-15"`) and `visitors` (a whole number). A date can appear several times, and some days are **missing** (no visitors were recorded).

Write `visitor_trend(visits)` that returns a DataFrame with one row for **every day** from the earliest to the latest date (oldest first) and these columns:

1. `date`: text like `"2024-03-15"`
2. `visitors`: the total for that day (`0` for missing days)
3. `avg_3`: the average of `visitors` over this day and the **two days before it**, rounded to 2 decimals. The first two days use however many days exist so far (1 or 2).

The row index does not matter.

**Example**

| date | visitors |
| --- | --- |
| 2024-01-01 | 10 |
| 2024-01-03 | 20 |
| 2024-01-03 | 10 |
| 2024-01-04 | 6 |

```python
visitor_trend(visits)
#          date  visitors  avg_3
# 0  2024-01-01        10  10.00
# 1  2024-01-02         0   5.00
# 2  2024-01-03        30  13.33
# 3  2024-01-04         6  12.00
```
