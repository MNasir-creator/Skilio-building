def longest_climb(grid):
    if not grid or not grid[0]:
        return 0
    rows, cols = len(grid), len(grid[0])
    cells = sorted((grid[r][c], r, c) for r in range(rows) for c in range(cols))
    length = [[1] * cols for _ in range(rows)]
    best = 0
    for value, r, c in reversed(cells):
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] > value:
                length[r][c] = max(length[r][c], length[nr][nc] + 1)
        best = max(best, length[r][c])
    return best
