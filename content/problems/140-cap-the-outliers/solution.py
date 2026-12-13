import numpy as np


def cap_outliers(values, limit):
    arr = np.asarray(values, dtype=float)
    m = arr.mean()
    s = arr.std()
    return np.clip(arr, m - limit * s, m + limit * s).tolist()
