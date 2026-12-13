import pandas as pd


def top_paid(staff, n):
    ordered = staff.sort_values(["salary", "name"], ascending=[False, True])
    return ordered.head(n)[["name", "salary"]].reset_index(drop=True)
