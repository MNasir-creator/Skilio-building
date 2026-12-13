def grid_contains(grid, target):
    if not grid or not grid[0]:
        return False
    r, c = 0, len(grid[0]) - 1
    while r < len(grid) and c >= 0:
        value = grid[r][c]
        if value == target:
            return True
        if value > target:
            c -= 1
        else:
            r += 1
    return False
