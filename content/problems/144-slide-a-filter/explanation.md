## What the problem asks

This is the core operation of image filters (blur, sharpen, edge detection) and of convolutional neural networks. For every position, multiply a window of the image by the kernel element by element and add up the result.

## Plain loops are slow

Four nested loops (output rows, output columns, kernel rows, kernel columns) in Python: for a 100 × 100 image and a 3 × 3 kernel that is about 86,000 multiplications done one by one.

## Step 1: get all windows as one array

`sliding_window_view(img, (h, w))` returns an array of shape `(H − h + 1, W − w + 1, h, w)`: `windows[i, j]` is the `h × w` window whose top-left corner is `(i, j)`. It does **not** copy the data: it is a *view* that reuses the image's memory with clever strides.

## Step 2: multiply and sum every window

We want, for every `(i, j)`: the sum over `(k, l)` of `windows[i, j, k, l] × kernel[k, l]`.

`np.einsum("ijkl,kl->ij", windows, kernel)` says exactly that: the indexes `k, l` appear in the inputs but not in the output, so they are summed. An equivalent version is `(windows * kernel).sum(axis=(2, 3))` (broadcasting the kernel over the last two axes).

## Walk through an example

Kernel `[[1, 0], [0, −1]]` computes "top-left minus bottom-right" of each 2 × 2 window. For the window `[[1, 2], [4, 5]]`: 1 − 5 = **−4**. Every window of this image gives −4.

## About flipping

In mathematics, *convolution* flips the kernel; deep-learning libraries actually compute this un-flipped version (called *cross-correlation*). The task asks for the un-flipped one.

## Common mistakes

- Off-by-one in the output size (it is `H − h + 1`, not `H − h`).
- Flipping the kernel.
- Building a Python list of windows (slow and memory-hungry).

## Full solution

```python
import numpy as np
from numpy.lib.stride_tricks import sliding_window_view


def apply_filter(image, kernel):
    img = np.asarray(image, dtype=float)
    ker = np.asarray(kernel, dtype=float)
    windows = sliding_window_view(img, ker.shape)
    return np.einsum("ijkl,kl->ij", windows, ker).tolist()
```

## How fast is it?

- **Time:** O(H × W × h × w), all inside NumPy.
- **Extra memory:** O(output size); the window view itself does not copy the image.
