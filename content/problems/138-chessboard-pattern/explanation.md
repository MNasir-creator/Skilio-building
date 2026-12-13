## What the problem asks

Fill a square grid with a chessboard pattern. The key observation: cell `(row, col)` is `1` exactly when `row + col` is **even**.

## The NumPy idea: broadcasting a column against a row

- `rows = np.arange(n).reshape(-1, 1)` is a **column**: shape `(n, 1)`.
- `cols = np.arange(n)` is a **row**: shape `(n,)`.

Adding them, NumPy stretches both to `(n, n)`, so `rows + cols` is a full table with `row + col` in every cell, without any loop:

```
0 1 2
1 2 3
2 3 4
```

Then `(rows + cols) % 2 == 0` gives `True`/`False`, and `.astype(int)` turns that into `1`/`0`.

## Other ways

- `np.indices((n, n)).sum(axis=0) % 2 == 0` works the same way.
- Slicing: start with zeros, then `board[::2, ::2] = 1` and `board[1::2, 1::2] = 1`.

## Walk through an example

`n = 3`: the sums are `0 1 2 / 1 2 3 / 2 3 4`; even sums become 1 → `[[1,0,1],[0,1,0],[1,0,1]]`.

## Common mistakes

- Starting with 0 in the top-left corner (`% 2 == 1`).
- Returning booleans instead of ints (`True` is not `1` for this checker).
- `reshape(-1, 1)` is needed: two flat arrays of length `n` would just add element by element.

## Full solution

```python
import numpy as np


def chessboard(n):
    rows = np.arange(n).reshape(-1, 1)
    cols = np.arange(n)
    return ((rows + cols) % 2 == 0).astype(int).tolist()
```

## How fast is it?

- **Time:** O(n²).
- **Extra memory:** O(n²).
