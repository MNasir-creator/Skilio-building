import pandas as pd


def fill_scores(results):
    out = results.copy()
    mean = out["score"].mean()
    fill = 0 if pd.isna(mean) else round(mean, 2)
    out["score"] = out["score"].fillna(fill)
    return out[["student", "score"]].reset_index(drop=True)
