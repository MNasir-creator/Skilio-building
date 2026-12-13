A string made of the characters `( ) [ ] { }` is **balanced** if:

- every opening bracket is closed by the same type of bracket, and
- brackets close in the right order (the last one opened is the first one closed).

Write `is_balanced(text)` that returns `True` or `False`. An empty string is balanced.

**Example**

```python
is_balanced("([]{})")   # True
is_balanced("([)]")     # False
is_balanced("((")       # False
```
