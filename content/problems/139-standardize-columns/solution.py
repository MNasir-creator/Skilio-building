import numpy as np


def standardize(rows):
    arr = np.asarray(rows, dtype=float)
    mean = arr.mean(axis=0)
    std = arr.std(axis=0)
    safe = np.where(std == 0, 1.0, std)
    out = (arr - mean) / safe
    out[:, std == 0] = 0.0
    return out.tolist()
