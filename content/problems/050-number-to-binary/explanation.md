## What the problem asks

Write a number using only the digits 0 and 1.

## The idea: repeated division by 2

- `n % 2` is the **last** binary digit (1 if the number is odd, 0 if even).
- `n // 2` removes that last digit.

Repeat until `n` is 0. The digits come out from right to left, so reverse them at the end.

## Walk through an example

`n = 13`

| n | n % 2 | n // 2 |
| --- | --- | --- |
| 13 | 1 | 6 |
| 6 | 0 | 3 |
| 3 | 1 | 1 |
| 1 | 1 | 0 |

Digits collected: `1, 0, 1, 1` → reversed → `"1101"` (8 + 4 + 1 = 13 ✓).

## Common mistakes

- Forgetting `n == 0`: the loop never runs and you return `""`.
- Forgetting to reverse.
- Building the string with `bits = str(n % 2) + bits` works too (no reverse needed), but creates a new string each time.

## Full solution

```python
def int_to_binary(n):
    if n == 0:
        return "0"
    bits = []
    while n > 0:
        bits.append(str(n % 2))
        n //= 2
    return "".join(reversed(bits))
```

## How fast is it?

- **Time:** O(log n): one step per binary digit.
- **Extra memory:** O(log n) for the digits.
