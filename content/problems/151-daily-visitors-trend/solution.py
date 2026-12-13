import pandas as pd


def visitor_trend(visits):
    daily = visits.assign(date=pd.to_datetime(visits["date"])).groupby("date")["visitors"].sum()
    days = pd.date_range(daily.index.min(), daily.index.max(), freq="D")
    daily = daily.reindex(days, fill_value=0)
    out = pd.DataFrame({
        "date": days.strftime("%Y-%m-%d"),
        "visitors": daily.to_numpy(),
        "avg_3": daily.rolling(3, min_periods=1).mean().round(2).to_numpy(),
    })
    return out
