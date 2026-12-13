import pandas as pd


def count_per_category(products):
    counts = products.groupby("category").size().reset_index(name="count")
    counts = counts.sort_values(["count", "category"], ascending=[False, True])
    return counts.reset_index(drop=True)
