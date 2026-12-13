import pandas as pd


def sessions(events):
    ev = events.sort_values(["user", "minute"]).reset_index(drop=True)
    gap = ev.groupby("user")["minute"].diff()
    new_session = gap.isna() | (gap > 30)
    ev["session"] = new_session.astype(int).groupby(ev["user"]).cumsum()
    out = ev.groupby(["user", "session"]).agg(
        start=("minute", "min"), end=("minute", "max"), events=("minute", "size"),
    ).reset_index()
    return out.sort_values(["user", "session"]).reset_index(drop=True)
