## What the problem asks

Solve the puzzle: fill all zeros so the row, column and box rules hold.

## The idea: backtracking with smart choices

1. **Remember what is used.** Keep a set of digits for each row, each column and each box. Box number for cell `(r, c)` is `r // 3 * 3 + c // 3`.
2. **Pick the most constrained empty cell.** Among all empty cells, choose the one with the **fewest** allowed digits. If a cell has only one option, filling it is forced; if it has zero, we know right away this branch is wrong. This single trick makes even very hard puzzles fast.
3. **Try each allowed digit**: write it, mark it as used, and recurse.
4. If the recursion fails, **undo** (remove the marks, clear the cell) and try the next digit.
5. When no empty cells are left, the puzzle is solved.

## Why "fewest options first" matters

Plain backtracking fills cells left to right, top to bottom. On hard puzzles it can make a wrong guess early and only discover the problem after millions of steps. Choosing the most constrained cell discovers contradictions immediately, so far fewer branches are explored.

## Walk through a small piece

In the example's first row `5 3 _ _ 7 _ _ _ _`, the cell at column 2 cannot be 5, 3 or 7 (row), nor 6, 8, 4, 7 (column), nor 5, 3, 6, 9, 8 (box), which leaves very few options. Cells like that are filled first.

## Common mistakes

- Computing the box index wrongly (`r // 3 + c // 3` mixes up boxes).
- Forgetting to undo the sets when backtracking.
- Changing the caller's grid (we work on a copy).

## Full solution

```python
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
```

## How fast is it?

- **Time:** Exponential in the worst case, but well under a second for real puzzles thanks to the most-constrained-cell rule.
- **Extra memory:** O(1): the board is always 9 × 9.
