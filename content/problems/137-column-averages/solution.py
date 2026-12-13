import numpy as np


def column_means(rows):
    return np.asarray(rows, dtype=float).mean(axis=0).tolist()
