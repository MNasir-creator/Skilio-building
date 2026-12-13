import pandas as pd


def rank_in_team(scores, top):
    out = scores.copy()
    out["rank"] = out.groupby("team")["points"].rank(method="dense", ascending=False).astype(int)
    out = out[out["rank"] <= top]
    out = out.sort_values(["team", "rank", "player"])
    return out[["team", "player", "points", "rank"]].reset_index(drop=True)
