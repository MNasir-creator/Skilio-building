from collections import deque


def shortest_with_breaks(grid, k):
    rows, cols = len(grid), len(grid[0])
    if rows == 1 and cols == 1:
        return 0
    k = min(k, rows + cols - 2)
    best_left = [[-1] * cols for _ in range(rows)]
    best_left[0][0] = k
    queue = deque([(0, 0, k)])
    steps = 0
    while queue:
        steps += 1
        for _ in range(len(queue)):
            r, c, left = queue.popleft()
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < rows and 0 <= nc < cols:
                    rest = left - grid[nr][nc]
                    if rest < 0 or rest <= best_left[nr][nc]:
                        continue
                    if nr == rows - 1 and nc == cols - 1:
                        return steps
                    best_left[nr][nc] = rest
                    queue.append((nr, nc, rest))
    return -1
