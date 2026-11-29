import pandas as pd


def revenue_by_city(sales):
    revenue = (sales["price"] * sales["quantity"]).groupby(sales["city"]).sum()
    frame = revenue.rename("revenue").reset_index()
    frame = frame.sort_values(["revenue", "city"], ascending=[False, True])
    return pd.Series(frame["revenue"].to_numpy(), index=frame["city"].to_numpy())
