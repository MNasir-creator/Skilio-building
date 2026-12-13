import pandas as pd


def never_ordered(customers, orders):
    merged = customers.merge(
        orders[["customer_id"]].drop_duplicates(),
        left_on="id", right_on="customer_id", how="left", indicator=True,
    )
    missing = merged[merged["_merge"] == "left_only"]
    return missing[["id", "name"]].sort_values("id").reset_index(drop=True)
