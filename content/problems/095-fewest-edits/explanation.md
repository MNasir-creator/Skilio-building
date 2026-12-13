## What the problem asks

This is the **edit distance** (Levenshtein distance). Spell checkers use it to find words "close" to a typo.

## The idea: a table over prefixes

Let `D[i][j]` be the fewest edits that turn the first `i` characters of `a` into the first `j` characters of `b`.

- `D[0][j] = j`: build `j` characters from nothing with `j` inserts.
- `D[i][0] = i`: delete all `i` characters.
- If the last characters are equal, they need no edit: `D[i][j] = D[i-1][j-1]`.
- Otherwise the last step was one of:
  - replace `a[i-1]` with `b[j-1]` → `D[i-1][j-1] + 1`,
  - delete `a[i-1]` → `D[i-1][j] + 1`,
  - insert `b[j-1]` → `D[i][j-1] + 1`.

  Take the smallest.

As with the shared-sequence problem, two rows are enough.

## Walk through an example

`"horse"` → `"ros"` costs 3:

1. replace `h` with `r` → `rorse`
2. delete `r` → `rose`
3. delete `e` → `ros`

The table's bottom-right cell is 3.

## Common mistakes

- Forgetting the first row and column (`0, 1, 2, ...`).
- Mixing up which neighbour means insert and which means delete (both cost 1, so the answer is still right, but the explanation of the steps changes).
- Recursion without remembering results.

## Full solution

```python
def fewest_edits(a, b):
    previous = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        current = [i] + [0] * len(b)
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                current[j] = previous[j - 1]
            else:
                current[j] = 1 + min(previous[j - 1], previous[j], current[j - 1])
        previous = current
    return previous[len(b)]
```

## How fast is it?

- **Time:** O(n × m).
- **Extra memory:** O(m) with two rows.
