Write `smallest_window(text, word)` that returns the **shortest substring** of `text` that contains every character of `word`, **including repeats** (if `word` has two `a`s, the window needs two `a`s).

- If several windows have the smallest length, return the one that starts **first**.
- If there is no such window, return `""`.

**Example**

```python
smallest_window("CXAYBZAQCB", "ABC")  # "AQCB"
smallest_window("a", "aa")            # ""
```
