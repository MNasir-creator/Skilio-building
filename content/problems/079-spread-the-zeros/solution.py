def spread_zeros(grid):
    rows = {r for r, row in enumerate(grid) for v in row if v == 0}
    cols = {c for row in grid for c, v in enumerate(row) if v == 0}
    return [
        [0 if r in rows or c in cols else v for c, v in enumerate(row)]
        for r, row in enumerate(grid)
    ]
