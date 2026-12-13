## What the problem asks

Is there a whole number `k ≥ 0` with `2**k == n`?

## The simple way

Keep dividing by 2 while the number is even. A power of two ends at exactly 1; anything else ends at an odd number bigger than 1.

## The bit trick (used below)

In binary, a power of two has exactly **one** `1` bit:

| n | binary | n − 1 | binary |
| --- | --- | --- | --- |
| 8 | 1000 | 7 | 0111 |
| 12 | 1100 | 11 | 1011 |

Subtracting 1 flips the lowest `1` bit to `0` and all the bits below it to `1`. So `n & (n - 1)` removes the lowest `1` bit. If the result is 0, there was only one `1` bit, so `n` is a power of two. (`&` is "bitwise AND": a bit is 1 only if it is 1 in both numbers.)

We also need `n > 0`, because `0 & -1 == 0` would otherwise say yes.

## Common mistakes

- Forgetting zero and negative numbers.
- Using `math.log2(n).is_integer()`: floating point rounding can give wrong answers for big numbers.

## Full solution

```python
def is_power_of_two(n):
    return n > 0 and n & (n - 1) == 0
```

## How fast is it?

- **Time:** O(1) with the bit trick.
- **Extra memory:** O(1).
