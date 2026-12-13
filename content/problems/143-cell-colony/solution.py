import numpy as np


def colony_after(board, steps):
    grid = np.asarray(board, dtype=np.int8)
    rows, cols = grid.shape
    for _ in range(steps):
        padded = np.pad(grid, 1)
        neighbours = sum(
            padded[1 + dr:1 + dr + rows, 1 + dc:1 + dc + cols]
            for dr in (-1, 0, 1)
            for dc in (-1, 0, 1)
            if (dr, dc) != (0, 0)
        )
        grid = ((neighbours == 3) | ((grid == 1) & (neighbours == 2))).astype(np.int8)
    return grid.astype(int).tolist()
