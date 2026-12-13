## What the problem asks

Find rows in one table that have **no partner** in another table. In SQL this is called an *anti-join*; it answers questions like "which customers never bought anything?" or "which users never logged in?".

## Option 1 (used below): left merge with an indicator

```python
customers.merge(orders_ids, left_on="id", right_on="customer_id",
                how="left", indicator=True)
```

- `how="left"` keeps **every** customer, whether or not a matching order exists.
- `indicator=True` adds a column `_merge` saying where each row came from: `"both"` (found a match) or `"left_only"` (no match).
- Keep the rows where `_merge == "left_only"`.

We drop duplicate customer ids from `orders` first, so a customer with many orders does not create many rows.

## Option 2: `isin`

```python
customers[~customers["id"].isin(orders["customer_id"])]
```

`isin` checks each id against the order list, and `~` means "not". This is shorter and works just as well for one key column. Knowing the merge version helps for anti-joins on several columns.

## Walk through an example

Customer ids 1, 2, 3; ordered ids {3, 1}. Only id 2 is `left_only` → Bilal.

## Common mistakes

- An inner merge (`how="inner"`) keeps only the customers **with** orders: the opposite.
- Forgetting to sort or to select only `id` and `name`.

## Full solution

```python
import pandas as pd


def never_ordered(customers, orders):
    merged = customers.merge(
        orders[["customer_id"]].drop_duplicates(),
        left_on="id", right_on="customer_id", how="left", indicator=True,
    )
    missing = merged[merged["_merge"] == "left_only"]
    return missing[["id", "name"]].sort_values("id").reset_index(drop=True)
```

## How fast is it?

- **Time:** O(n + m) on average (hash join).
- **Extra memory:** O(n + m).
