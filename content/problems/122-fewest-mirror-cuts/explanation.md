## What the problem asks

Split the string into palindromic pieces. With `p` pieces you need `p − 1` cuts, so we minimise the number of pieces.

## The idea: best answer for every prefix

Let `cuts[k]` be the fewest cuts for the first `k` characters. A handy trick: set `cuts[0] = −1`, so that a prefix which is itself a palindrome gets `cuts[0] + 1 = 0` cuts.

If `text[i .. j]` is a palindrome, then the first `j + 1` characters can be split as "best split of the first `i`" + this palindrome:

> `cuts[j + 1] = min(cuts[j + 1], cuts[i] + 1)`

## Finding all palindromes without an extra table

Expand around every centre (like the longest-mirror-piece problem): odd centres `(c, c)` and even centres `(c, c + 1)`. Every time the expansion reaches a palindrome `text[left .. right]`, use it to improve `cuts[right + 1]`.

Each palindrome is found once, and there are at most O(n²) of them.

Starting values `cuts[k] = k − 1` are the worst case: every single character is its own piece.

## Walk through an example

`"aab"`:

- palindromes: `a` (0), `a` (1), `b` (2), `aa` (0–1).
- `cuts` starts as `[-1, 0, 1, 2]`.
- `aa` at 0–1 → `cuts[2] = min(1, cuts[0] + 1) = 0`.
- `b` at 2 → `cuts[3] = min(2, cuts[2] + 1) = 1`. Answer **1**.

## Common mistakes

- Checking every substring with slicing and reversing: O(n³).
- Off-by-one between "first k characters" and index positions.

## Full solution

```python
def fewest_cuts(text):
    n = len(text)
    if n == 0:
        return 0
    cuts = list(range(-1, n))
    for centre in range(n):
        for left, right in ((centre, centre), (centre, centre + 1)):
            while left >= 0 and right < n and text[left] == text[right]:
                cuts[right + 1] = min(cuts[right + 1], cuts[left] + 1)
                left -= 1
                right += 1
    return cuts[n]
```

## How fast is it?

- **Time:** O(n²).
- **Extra memory:** O(n).
