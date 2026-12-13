## What the problem asks

List every string of `n` opening and `n` closing brackets where brackets close properly.

## The idea: only make moves that can still lead to a balanced string

Build the string one character at a time, keeping how many `(` and `)` we have used:

- We may add `(` if we have used fewer than `n`.
- We may add `)` only if there is an **unclosed** `(`, that is `closed < opened`.

Following these two rules, every finished string (length 2n) is automatically balanced, and we never waste time on dead ends.

Trying `(` before `)` produces the strings in sorted order.

## Walk through an example

n = 2:

```
"" → "(" → "((" → "(()" → "(())" ✓
         → "()" → "()(" → "()()" ✓
```

## Good to know

The number of answers is the n-th **Catalan number**: 1, 1, 2, 5, 14, 42, 132, ... These numbers count many structures (binary trees, ways to triangulate a polygon, mountain paths).

## Common mistakes

- Generating all 2²ⁿ strings and then filtering: correct but slow.
- Allowing `)` when `closed == opened`, which creates strings like `")("`.

## Full solution

```python
def bracket_strings(n):
    result = []

    def build(text, opened, closed):
        if len(text) == 2 * n:
            result.append(text)
            return
        if opened < n:
            build(text + "(", opened + 1, closed)
        if closed < opened:
            build(text + ")", opened, closed + 1)

    build("", 0, 0)
    return result
```

## How fast is it?

- **Time:** Proportional to the number of answers times n (about 4ⁿ / n^1.5 answers).
- **Extra memory:** O(n) for the recursion depth besides the output.
