import numpy as np


def top_positions(values, k):
    arr = np.asarray(values)
    order = np.argsort(-arr, kind="stable")
    return order[:k].tolist()
