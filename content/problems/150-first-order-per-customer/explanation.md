## What the problem asks

Summarise per customer: details of the **first** order (a row-level fact) plus a **count** (an aggregate). Combining the two is the interesting part.

## Step 1: the first order per customer

Sort so that each customer's first order comes first: by `customer`, then `date` ascending, then `amount` **descending** (for the same-day rule). Then `drop_duplicates("customer", keep="first")` keeps only the first row of each customer.

Dates written as `YYYY-MM-DD` text sort correctly as text, because the biggest unit comes first and every part has a fixed width.

## Step 2: the number of orders

`orders.groupby("customer").size()` counts rows per customer. `.rename("orders")` names the Series so it becomes a column with that name.

## Step 3: combine

Set `customer` as the index of the first-order table and `join` the counts: `join` matches rows **by index**, so each customer gets their own count.

Then rename the columns, sort, and use `reset_index()` to bring `customer` back as a column.

## Another way

`groupby("customer").agg(first_date=("date", "min"), orders=("date", "size"))` gets the date and count in one go, but then you need a merge to find the amount on that date. Sorting first avoids that.

## Walk through an example

Ana's orders sorted: 2024-01-20 (45), 2024-02-10 (30) → first is 2024-01-20 with 45; she has 2 orders. Bilal has one order.

## Common mistakes

- `groupby().min()` on each column separately: the minimum amount may come from a different order than the minimum date.
- Forgetting the same-day tie rule.

## Full solution

```python
import pandas as pd


def first_orders(orders):
    ordered = orders.sort_values(["customer", "date", "amount"], ascending=[True, True, False])
    first = ordered.drop_duplicates("customer", keep="first")
    counts = orders.groupby("customer").size().rename("orders")
    out = first.set_index("customer")[["date", "amount"]].join(counts)
    out = out.rename(columns={"date": "first_date", "amount": "first_amount"})
    return out.sort_index().reset_index()[["customer", "first_date", "first_amount", "orders"]]
```

## How fast is it?

- **Time:** O(n log n).
- **Extra memory:** O(n).
