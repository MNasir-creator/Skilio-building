def spiral(grid):
    result = []
    if not grid:
        return result
    top, bottom = 0, len(grid) - 1
    left, right = 0, len(grid[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            result.append(grid[top][c])
        for r in range(top + 1, bottom + 1):
            result.append(grid[r][right])
        if top < bottom:
            for c in range(right - 1, left - 1, -1):
                result.append(grid[bottom][c])
        if left < right:
            for r in range(bottom - 1, top, -1):
                result.append(grid[r][left])
        top, bottom, left, right = top + 1, bottom - 1, left + 1, right - 1
    return result
