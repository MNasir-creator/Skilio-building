import numpy as np


def scale_to_unit(values):
    arr = np.asarray(values, dtype=float)
    if arr.size == 0:
        return []
    low, high = arr.min(), arr.max()
    if high == low:
        return np.zeros_like(arr).tolist()
    return ((arr - low) / (high - low)).tolist()
