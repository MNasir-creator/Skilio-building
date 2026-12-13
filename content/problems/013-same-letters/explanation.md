## What the problem asks

Do the two strings contain the same characters, the same number of times each?

## Two ways to solve it

**Sort both.** If you sort the characters of each string, anagrams give the same result: `sorted("listen") == sorted("silent")`. Short and correct, O(n log n).

**Count characters (used below).** Count how often each character appears in `a`, then "use up" those counts with the characters of `b`:

1. If the lengths differ, they cannot be anagrams.
2. Build `counts` from `a`, for example `{"l": 1, "i": 1, ...}`.
3. For each character of `b`, if its count is already 0 (or it never appeared), `b` has a character `a` does not have enough of → `False`. Otherwise subtract 1.
4. If we get through all of `b`, every count was used exactly, because the lengths are equal.

## Walk through an example

`a = "apple"` gives counts `{a: 1, p: 2, l: 1, e: 1}`. Reading `b = "paple"`: p→1, a→0, p→0, l→0, e→0. Never hit zero early → `True`.

## Common mistakes

- Comparing `set(a) == set(b)`: `"aab"` and `"abb"` have the same set but are not anagrams.
- Forgetting the length check with the counting method: `"ab"` and `"abc"` would pass step 3 if you only walk `a`.
- `collections.Counter(a) == Counter(b)` is a nice one-line version of the counting idea.

## Full solution

```python
def is_anagram(a, b):
    if len(a) != len(b):
        return False
    counts = {}
    for ch in a:
        counts[ch] = counts.get(ch, 0) + 1
    for ch in b:
        if counts.get(ch, 0) == 0:
            return False
        counts[ch] -= 1
    return True
```

## How fast is it?

- **Time:** O(n) with counting (O(n log n) with sorting).
- **Extra memory:** O(k) for k different characters.
