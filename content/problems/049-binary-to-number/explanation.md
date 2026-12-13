## What the problem asks

In base 2, each position is worth twice the position to its right: `101` is 1×4 + 0×2 + 1×1 = 5.

## The idea: read left to right, double each time

When you read one more digit on the right of a number, everything read so far moves one place left, which **doubles** it. Then you add the new digit:

```
value = value * 2 + digit
```

It is the same thing you do in base 10 when you read `372` as ((3) × 10 + 7) × 10 + 2.

## Walk through an example

`"1011"`

| digit | value |
| --- | --- |
| start | 0 |
| 1 | 0 × 2 + 1 = 1 |
| 0 | 1 × 2 + 0 = 2 |
| 1 | 2 × 2 + 1 = 5 |
| 1 | 5 × 2 + 1 = **11** |

## Common mistakes

- Reading from the left but giving the first digit the smallest weight (that reverses the number).
- Using `2 ** position` with the wrong position count; the doubling method avoids powers completely.

## Full solution

```python
def binary_to_int(bits):
    value = 0
    for b in bits:
        value = value * 2 + (1 if b == "1" else 0)
    return value
```

## How fast is it?

- **Time:** O(n) for n bits.
- **Extra memory:** O(1) (the number itself grows).
