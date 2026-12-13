import numpy as np


def moving_average(values, window):
    arr = np.asarray(values, dtype=float)
    if window > len(arr):
        return []
    sums = np.cumsum(np.insert(arr, 0, 0.0))
    return ((sums[window:] - sums[:-window]) / window).tolist()
