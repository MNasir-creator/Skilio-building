## What the problem asks

Slide a window of `len(word)` characters along the text and report every start where the window has exactly the same letter counts as `word`.

## The slow way

For every start, sort the window and compare: O(n × k log k).

## The idea: a sliding window of counts

1. Count the letters of `word` once: `need`.
2. Move a window of size `k` along the text, keeping its letter counts in `window`:
   - add the new character on the right,
   - once the window is longer than `k`, remove the character that just left on the left (and delete it when its count drops to 0, so the dictionaries can be compared directly).
3. Whenever `window == need`, the window is an anagram: record its start `i − k + 1`.

Comparing two dictionaries costs at most the alphabet size, so each step is cheap.

## Walk through an example

`text = "abab"`, `word = "ab"` (`need = {a: 1, b: 1}`):

| i | window letters | window counts | match? |
| --- | --- | --- | --- |
| 0 | a | {a:1} | no |
| 1 | ab | {a:1, b:1} | yes → 0 |
| 2 | ba | {b:1, a:1} | yes → 1 |
| 3 | ab | {a:1, b:1} | yes → 2 |

## Common mistakes

- Leaving zero counts in the dictionary: `{a: 1, b: 0}` is not equal to `{a: 1}`.
- Off-by-one in the start index (`i − k + 1`).
- Forgetting the case where the word is longer than the text.

## Full solution

```python
def scrambled_starts(text, word):
    k = len(word)
    if k == 0 or k > len(text):
        return []
    need = {}
    for ch in word:
        need[ch] = need.get(ch, 0) + 1
    window = {}
    result = []
    for i, ch in enumerate(text):
        window[ch] = window.get(ch, 0) + 1
        if i >= k:
            old = text[i - k]
            window[old] -= 1
            if window[old] == 0:
                del window[old]
        if window == need:
            result.append(i - k + 1)
    return result
```

## How fast is it?

- **Time:** O(n · A), where A is the number of different letters (at most 26 for lowercase text).
- **Extra memory:** O(A).
