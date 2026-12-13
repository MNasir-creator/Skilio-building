## What the problem asks

Repeat "sum of digits" until only one digit remains.

## The idea

Two loops:

- the **outer** loop runs while `n` has two or more digits (`n >= 10`);
- the **inner** loop adds up the digits of `n`.

To get digits without turning the number into text: `n % 10` is the last digit and `n // 10` removes it. For `n = 38`: `38 % 10 = 8`, `38 // 10 = 3`, then `3 % 10 = 3`, `3 // 10 = 0` → total 11.

## Walk through an example

`n = 9875` → 9 + 8 + 7 + 5 = 29 → 2 + 9 = 11 → 1 + 1 = **2**.

## A neat maths shortcut

A number and the sum of its digits always leave the same remainder when divided by 9. So the answer is `0` for `n = 0`, and otherwise `1 + (n - 1) % 9`. It is a nice trick, but the loop version is easier to explain and to trust.

## Common mistakes

- Summing the digits only once (`38` would give 11).
- Using `str(n)` is fine too: `sum(int(d) for d in str(n))`.

## Full solution

```python
def digit_root(n):
    while n >= 10:
        total = 0
        while n > 0:
            total += n % 10
            n //= 10
        n = total
    return n
```

## How fast is it?

- **Time:** O(d), where d is the number of digits: each round shrinks the number a lot.
- **Extra memory:** O(1).
