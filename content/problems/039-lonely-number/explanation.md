## What the problem asks

All values come in pairs except one. Find the one without a partner.

## Easy way

Count each value in a dictionary and return the one with count 1. That uses O(n) memory.

## The XOR trick (used below)

`^` is "exclusive or" on the bits of two numbers. It has three useful rules:

- `x ^ x == 0` (a number cancels itself),
- `x ^ 0 == x`,
- order does not matter: `a ^ b ^ a == b`.

So if we XOR **all** the numbers together, every pair cancels to 0, and only the lonely number is left.

## Walk through an example

`[4, 1, 2, 1, 2]` → `4 ^ 1 ^ 2 ^ 1 ^ 2` = `4 ^ (1 ^ 1) ^ (2 ^ 2)` = `4 ^ 0 ^ 0` = **4**.

It also works for negative numbers in Python.

## Common mistakes

- Using `numbers.count(x)` in a loop: O(n²).
- Sorting and checking neighbours: works, but O(n log n).
- Using the XOR trick when values appear **three** times: it only works when the duplicates come in pairs.

## Full solution

```python
def lonely_number(numbers):
    result = 0
    for x in numbers:
        result ^= x
    return result
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(1).
