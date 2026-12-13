Write `pattern_match(text, pattern)` that returns `True` if the **whole** `text` matches `pattern`, where:

- `.` matches any single character,
- `*` means "zero or more of the character (or `.`) just before it",
- every other character matches itself.

Every `*` in the pattern comes right after a normal character or a `.`.

**Example**

```python
pattern_match("aa", "a")        # False
pattern_match("aa", "a*")       # True
pattern_match("ab", ".*")       # True
pattern_match("aab", "c*a*b")   # True   (c* matches nothing)
```
