import numpy as np


def distance_table(a, b):
    pa = np.asarray(a, dtype=float)
    pb = np.asarray(b, dtype=float)
    diff = pa[:, None, :] - pb[None, :, :]
    return np.sqrt((diff ** 2).sum(axis=2)).tolist()
