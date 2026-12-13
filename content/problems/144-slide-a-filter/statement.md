`image` is an `H × W` grid of numbers and `kernel` a smaller `h × w` grid of weights (`h <= H`, `w <= W`). Place the kernel on top of every position where it fits completely inside the image. At each position, multiply the overlapping numbers and add them up.

Write `apply_filter(image, kernel)` that returns the `(H - h + 1) × (W - w + 1)` grid of these sums (list of lists of floats). Cell `[i][j]` is the sum for the kernel's top-left corner placed on `image[i][j]`. Do **not** flip the kernel.

Images can be 100 × 100. Use NumPy, without Python loops over pixels. Answers within `0.000001` count as correct.

**Example**

```python
apply_filter([[1, 2, 3],
              [4, 5, 6],
              [7, 8, 9]], [[1, 0], [0, -1]])
# [[-4.0, -4.0],
#  [-4.0, -4.0]]
```
