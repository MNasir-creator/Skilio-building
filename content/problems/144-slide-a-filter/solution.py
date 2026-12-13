import numpy as np
from numpy.lib.stride_tricks import sliding_window_view


def apply_filter(image, kernel):
    img = np.asarray(image, dtype=float)
    ker = np.asarray(kernel, dtype=float)
    windows = sliding_window_view(img, ker.shape)
    return np.einsum("ijkl,kl->ij", windows, ker).tolist()
