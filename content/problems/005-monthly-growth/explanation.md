## What the problem asks

Turn individual orders into a monthly report with the percentage change from one month to the next.

## Step 1: the month of each order

The dates are text like `"2024-03-15"`, so the first 7 characters are the month: `orders["date"].str.slice(0, 7)`. (`pd.to_datetime(...).dt.strftime("%Y-%m")` also works.)

## Step 2: revenue per month

Group the amounts by that month and sum them. `sort_index()` puts the months oldest first; `"YYYY-MM"` text sorts correctly as text.

## Step 3: growth in percent

`pct_change()` computes `(this row − previous row) / previous row` for every row. The first row has no previous row, so it becomes `NaN`, exactly as the task asks. Multiply by 100 and round to 2 decimals.

Note that this compares with the previous **row**, not the previous calendar month: months without orders are simply not in the table.

## Step 4: build the result

Create a new DataFrame from the three pieces. `.to_numpy()` takes the plain values so they line up by position.

## Walk through an example

January: 100 + 100 = 200. February: 300. Growth for February: (300 − 200) / 200 × 100 = **50.0**. January's growth is `NaN`.

## Common mistakes

- Grouping by the full date instead of the month.
- Forgetting to sort the months.
- Filling the first growth value with 0 instead of leaving `NaN`.

## Full solution

```python
import pandas as pd


def monthly_growth(orders):
    month = orders["date"].str.slice(0, 7)
    revenue = orders["amount"].groupby(month).sum().sort_index()
    growth = (revenue.pct_change() * 100).round(2)
    return pd.DataFrame(
        {
            "month": revenue.index.to_list(),
            "revenue": revenue.to_numpy(),
            "growth_pct": growth.to_numpy(),
        }
    )
```

## How fast is it?

- **Time:** O(n log n).
- **Extra memory:** O(number of months).
