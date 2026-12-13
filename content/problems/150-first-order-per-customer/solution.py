import pandas as pd


def first_orders(orders):
    ordered = orders.sort_values(["customer", "date", "amount"], ascending=[True, True, False])
    first = ordered.drop_duplicates("customer", keep="first")
    counts = orders.groupby("customer").size().rename("orders")
    out = first.set_index("customer")[["date", "amount"]].join(counts)
    out = out.rename(columns={"date": "first_date", "amount": "first_amount"})
    return out.sort_index().reset_index()[["customer", "first_date", "first_amount", "orders"]]
