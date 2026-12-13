## What the problem asks

Decide whether the pattern can produce exactly the whole text. The hard part is `*`, which can match any number of characters, so we must explore choices without trying them all blindly.

## The idea: `ok[i][j]` = "text from i matches pattern from j"

Work on **suffixes**: `ok[i][j]` says whether `text[i:]` matches `pattern[j:]`.

- `ok[n][m] = True`: empty text matches empty pattern.
- Let `first` mean "the current text character exists and matches `pattern[j]`" (equal, or the pattern has `.`).
- If the next pattern character is `*` (so `pattern[j]` is starred):
  - **use it zero times**: skip `x*` in the pattern → `ok[i][j + 2]`;
  - **use it once more**: `first` matches, then keep the same pattern position for the rest of the text → `first and ok[i + 1][j]`.
- Otherwise: `first and ok[i + 1][j + 1]` (match one character and move both).

Fill the table from the back (larger `i` and `j` first), then read `ok[0][0]`.

## Walk through an example

`text = "aab"`, `pattern = "c*a*b"`:

- `c*` matches zero times (text starts with `a`) → check `"aab"` against `"a*b"`.
- `a*` takes `a`, takes another `a`, then stops → check `"b"` against `"b"` → match. **True**.

## Common mistakes

- Treating `*` as "any string" like a file wildcard (here it repeats the **previous** item).
- Matching only part of the text (the whole text must match).
- Plain recursion without remembering results: exponential time for patterns like `a*a*a*a*b`.

## Full solution

```python
def pattern_match(text, pattern):
    n, m = len(text), len(pattern)
    ok = [[False] * (m + 1) for _ in range(n + 1)]
    ok[n][m] = True
    for i in range(n, -1, -1):
        for j in range(m - 1, -1, -1):
            first = i < n and pattern[j] in (text[i], ".")
            if j + 1 < m and pattern[j + 1] == "*":
                ok[i][j] = ok[i][j + 2] or (first and ok[i + 1][j])
            else:
                ok[i][j] = first and ok[i + 1][j + 1]
    return ok[0][0]
```

## How fast is it?

- **Time:** O(n × m) for text length n and pattern length m.
- **Extra memory:** O(n × m) for the table.
