## What the problem asks

Compute revenue per row, total it per city, and sort the totals: a typical "sales report" query.

## Step 1: revenue per row

Multiplying two columns works element by element: `sales["price"] * sales["quantity"]` is a new Series with one revenue value per row.

## Step 2: total per city

`.groupby(sales["city"]).sum()` groups that Series by the city of each row and adds up each group. The result is a Series indexed by city.

## Step 3: sort with a tie-breaker

A Series can be sorted by its values (`sort_values`) or its index (`sort_index`), but here we need **both**: revenue high to low, then city A to Z. The simplest reliable way is to turn it into a DataFrame with two columns, sort by both, and build the Series again:

```python
frame = revenue.rename("revenue").reset_index()
frame = frame.sort_values(["revenue", "city"], ascending=[False, True])
```

## Walk through an example

Rows: Pune 10 × 3 = 30, Delhi 5 × 2 = 10, Pune 2 × 5 = 10. Totals: Pune 40, Delhi 10. Sorted: Pune 40, Delhi 10.

## Common mistakes

- Summing price and quantity separately and multiplying the totals (that is not the revenue).
- Sorting only by revenue, so tied cities come out in a random order.
- Returning a DataFrame when the task asks for a Series.

## Full solution

```python
import pandas as pd


def revenue_by_city(sales):
    revenue = (sales["price"] * sales["quantity"]).groupby(sales["city"]).sum()
    frame = revenue.rename("revenue").reset_index()
    frame = frame.sort_values(["revenue", "city"], ascending=[False, True])
    return pd.Series(frame["revenue"].to_numpy(), index=frame["city"].to_numpy())
```

## How fast is it?

- **Time:** O(n log n).
- **Extra memory:** O(number of cities).
