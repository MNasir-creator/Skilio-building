import numpy as np


def chessboard(n):
    rows = np.arange(n).reshape(-1, 1)
    cols = np.arange(n)
    return ((rows + cols) % 2 == 0).astype(int).tolist()
