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
