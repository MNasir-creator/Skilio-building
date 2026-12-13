Write `scrambled_starts(text, word)` that returns a sorted list of every index `i` where `text[i : i + len(word)]` is an **anagram** of `word` (the same letters in any order).

**Example**

```python
scrambled_starts("cbaebabacd", "abc")  # [0, 6]
scrambled_starts("abab", "ab")         # [0, 1, 2]
```
