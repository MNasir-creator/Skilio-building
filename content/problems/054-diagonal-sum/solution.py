def diagonal_sum(grid):
    n = len(grid)
    total = 0
    for i in range(n):
        total += grid[i][i]
        total += grid[i][n - 1 - i]
    if n % 2 == 1:
        total -= grid[n // 2][n // 2]
    return total
