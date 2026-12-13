## What the problem asks

Find the shortest stretch of `text` whose letters cover all of `word` (with counts).

## The idea: grow the window on the right, shrink it on the left

Use a window `text[left .. right]`:

1. Move `right` forward one character at a time, adding it to the window.
2. As soon as the window covers the whole word, it is a candidate. Now **shrink** from the left while it still covers the word: every step makes it shorter.
3. When the window just covered the word and cannot shrink further, record it if it is the best so far. Then drop the leftmost character (now the window is missing one character) and continue moving `right`.

Each character enters and leaves the window at most once, so this is O(n).

## The bookkeeping

- `need[ch]`: how many more of `ch` the window still needs. It can go **negative** when the window has extra copies.
- `missing`: how many characters of `word` are still not covered in total. When it hits 0, the window covers everything.

When adding a character: if `need[ch] > 0`, it fills a real gap, so `missing -= 1`. Either way `need[ch] -= 1`.

When shrinking: a left character with `need < 0` is an extra copy, so dropping it keeps the window valid.

## Walk through an example

`text = "CXAYBZAQCB"`, `word = "ABC"`

- First full cover ends at the first `B`: `"CXAYB"` (length 5). The `C` on the left is needed, so nothing can be dropped. Record it, then drop `C`.
- The next cover ends at the second `C`: window `"XAYBZAQC"`. Shrink the extras `X`, `A` (there is another `A` later) and `Y` → `"BZAQC"` (length 5, not better). Drop `B`.
- The next cover ends at the last `B`: window `"ZAQCB"`. Shrink the extra `Z` → `"AQCB"` (length 4) → new best.

## Common mistakes

- Ignoring repeated letters in `word` (using a set).
- Checking "does the window cover the word?" by comparing full counters at every step: correct but slower.
- Returning a later window of the same length (only replace when strictly shorter).

## Full solution

```python
def smallest_window(text, word):
    if not word:
        return ""
    need = {}
    for ch in word:
        need[ch] = need.get(ch, 0) + 1
    missing = len(word)
    left = 0
    best_start, best_len = 0, None
    for right, ch in enumerate(text):
        if need.get(ch, 0) > 0:
            missing -= 1
        need[ch] = need.get(ch, 0) - 1
        if missing == 0:
            while need[text[left]] < 0:
                need[text[left]] += 1
                left += 1
            if best_len is None or right - left + 1 < best_len:
                best_start, best_len = left, right - left + 1
            need[text[left]] += 1
            missing += 1
            left += 1
    return "" if best_len is None else text[best_start:best_start + best_len]
```

## How fast is it?

- **Time:** O(n + m) for text length n and word length m.
- **Extra memory:** O(k) for k different characters.
