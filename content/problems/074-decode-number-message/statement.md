A message of letters was turned into digits with `A = 1, B = 2, ..., Z = 26`. For example `"AB"` became `"12"`. But `"12"` could also be read as `"L"` (12).

Write `decode_ways(digits)` that returns how many different ways the digit string can be read back as letters.

- `"0"` alone is not a letter; `"06"` is not `"6"`.
- If the string cannot be read at all, return `0`.

**Example**

```python
decode_ways("12")   # 2   ("AB" or "L")
decode_ways("226")  # 3   ("BZ", "VF", "BBF")
decode_ways("06")   # 0
```
