def solve_puzzle(grid):
    board = [row[:] for row in grid]
    rows = [set() for _ in range(9)]
    cols = [set() for _ in range(9)]
    boxes = [set() for _ in range(9)]
    empty = []
    for r in range(9):
        for c in range(9):
            v = board[r][c]
            if v:
                rows[r].add(v)
                cols[c].add(v)
                boxes[r // 3 * 3 + c // 3].add(v)
            else:
                empty.append((r, c))

    def options(r, c):
        used = rows[r] | cols[c] | boxes[r // 3 * 3 + c // 3]
        return [d for d in range(1, 10) if d not in used]

    def fill():
        if not empty:
            return True
        best = min(range(len(empty)), key=lambda k: len(options(*empty[k])))
        empty[best], empty[-1] = empty[-1], empty[best]
        r, c = empty.pop()
        b = r // 3 * 3 + c // 3
        for d in options(r, c):
            board[r][c] = d
            rows[r].add(d)
            cols[c].add(d)
            boxes[b].add(d)
            if fill():
                return True
            rows[r].remove(d)
            cols[c].remove(d)
            boxes[b].remove(d)
        board[r][c] = 0
        empty.append((r, c))
        return False

    fill()
    return board
