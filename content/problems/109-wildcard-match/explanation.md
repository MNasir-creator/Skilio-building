## What the problem asks

This is how file patterns like `*.txt` work. `*` can swallow any number of characters, which creates many choices.

## A safe method: dynamic programming

`ok[i][j]` = "the first `i` text characters match the first `j` pattern characters". A `*` either matches nothing (`ok[i][j-1]`) or one more character (`ok[i-1][j]`). That is O(n × m) and easy to prove correct.

## A faster greedy method (used below)

Walk through the text and the pattern with two pointers `i` and `j`:

1. If the characters match (or the pattern has `?`), move both.
2. If the pattern has `*`, remember **where** it is (`star`) and where in the text we were (`mark`), and first try letting it match **nothing**: move only `j`.
3. If there is a mismatch but we have seen a `*`, **backtrack**: let that last `*` swallow one more text character (`mark += 1`), and restart matching just after the star.
4. If there is a mismatch and no star, fail.

After the text is used up, the rest of the pattern must be only `*`s.

Why only the **last** star? Any later choice can be fixed by letting the most recent `*` absorb more; earlier stars never need to change. This makes the method run in about O(n × m) in the worst case but usually much faster.

## Walk through an example

`"adceb"` vs `"*a*b"`:

- `*` → remember it, match nothing.
- `a` = `a` → move on.
- `*` → remember the second star.
- `b` vs `d`: mismatch → the second star swallows `d`; then `c`; then `e`; then `b` matches `b`. Text done, pattern done → **True**.

## Common mistakes

- Confusing this `*` (any sequence) with the regular-expression `*` (repeat previous character).
- Forgetting trailing `*`s in the pattern after the text ends.

## Full solution

```python
def wildcard_match(text, pattern):
    i = j = 0
    star = -1
    mark = 0
    while i < len(text):
        if j < len(pattern) and pattern[j] in ("?", text[i]):
            i += 1
            j += 1
        elif j < len(pattern) and pattern[j] == "*":
            star = j
            mark = i
            j += 1
        elif star != -1:
            j = star + 1
            mark += 1
            i = mark
        else:
            return False
    while j < len(pattern) and pattern[j] == "*":
        j += 1
    return j == len(pattern)
```

## How fast is it?

- **Time:** O(n × m) worst case, usually close to O(n + m).
- **Extra memory:** O(1).
