## What the problem asks

Find the biggest number that divides every number in the list.

## Euclid's method for two numbers

A divisor of `a` and `b` also divides `a % b` (the remainder). So `gcd(a, b) == gcd(b, a % b)`. Keep replacing the pair until the remainder is 0; the other number is the answer.

`gcd(48, 18)`: → (18, 12) → (12, 6) → (6, 0) → **6**.

This is one of the oldest algorithms we know (over 2,000 years old) and it is very fast: the numbers shrink quickly.

## From two numbers to a list

`gcd(a, b, c) == gcd(gcd(a, b), c)`. So start with the first number and fold in the others one at a time.

## Walk through an example

`[12, 18, 24]` → `gcd(12, 18) = 6` → `gcd(6, 24) = 6` → **6**.

## Common mistakes

- Trying every number from the smallest value down to 1: correct, but slow for big numbers.
- Mixing up `a % b` and `b % a`. With the loop `a, b = b, a % b`, the order fixes itself after one step anyway.
- You can stop early once the result is 1: nothing larger can divide everything.

## Full solution

```python
def gcd_of_list(numbers):
    def gcd(a, b):
        while b:
            a, b = b, a % b
        return a
    result = numbers[0]
    for x in numbers[1:]:
        result = gcd(result, x)
    return result
```

## How fast is it?

- **Time:** O(n · log M), where M is the largest number.
- **Extra memory:** O(1).
