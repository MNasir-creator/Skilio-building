Write `calculate(expression)` that evaluates a string containing non-negative whole numbers, `+`, `-`, `*`, `/`, brackets `(` `)` and spaces, and returns the result as an integer.

- `*` and `/` come before `+` and `-`; operators of the same level go from left to right.
- `/` is whole-number division that **rounds toward zero** (so `7 / -2` is `-3`, not `-4`).
- A `-` may also be a sign in front of a number or bracket, like `-(2 + 3)` or `2 * -3`.
- The expression is always valid, and you will never divide by zero.

Do **not** use `eval`.

**Example**

```python
calculate("3 + 2 * 2")          # 7
calculate(" 6 / 4 ")            # 1
calculate("(1 + (4 + 5 + 2) - 3) + (6 + 8)")  # 23
calculate("2 * (5 - 8) / 2")    # -3
```
