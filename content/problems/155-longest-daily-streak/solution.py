import pandas as pd


def longest_streaks(activity):
    days = activity.assign(day=pd.to_datetime(activity["date"]))[["user", "day"]]
    days = days.drop_duplicates().sort_values(["user", "day"]).reset_index(drop=True)
    position = days.groupby("user").cumcount()
    days["key"] = days["day"] - pd.to_timedelta(position, unit="D")
    runs = days.groupby(["user", "key"]).agg(
        days=("day", "size"), start=("day", "min"), end=("day", "max"),
    ).reset_index()
    runs = runs.sort_values(["user", "days", "start"], ascending=[True, False, True])
    best = runs.drop_duplicates("user", keep="first").copy()
    best["start"] = best["start"].dt.strftime("%Y-%m-%d")
    best["end"] = best["end"].dt.strftime("%Y-%m-%d")
    best = best.sort_values(["days", "user"], ascending=[False, True])
    return best[["user", "days", "start", "end"]].reset_index(drop=True)
