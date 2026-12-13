Write `wildcard_match(text, pattern)` that returns `True` if the **whole** `text` matches `pattern`, where:

- `?` matches exactly one character,
- `*` matches **any sequence** of characters, including none,
- every other character matches itself.

**Example**

```python
wildcard_match("aa", "a")      # False
wildcard_match("aa", "*")      # True
wildcard_match("cb", "?a")     # False
wildcard_match("adceb", "*a*b")# True
```
