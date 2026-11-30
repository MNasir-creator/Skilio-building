You get a DataFrame `orders` with the columns `date` (text like `"2024-03-15"`) and `amount` (a number).

Write a function `monthly_growth(orders)` that returns a **DataFrame** with one row per month that has orders, oldest first, and these columns in this order:

1. `month`: text like `"2024-03"`
2. `revenue`: the total `amount` for that month
3. `growth_pct`: the change from the previous row's revenue in percent, **rounded to 2 decimals**. The first row has no previous month, so its value is `NaN`.

Months with no orders are left out; growth is measured against the previous row. The row index does not matter.

**Example**

| date | amount |
| --- | --- |
| 2024-01-05 | 100 |
| 2024-01-20 | 100 |
| 2024-02-02 | 300 |

```python
monthly_growth(orders)
#      month  revenue  growth_pct
# 0  2024-01      200         NaN
# 1  2024-02      300        50.0
```
