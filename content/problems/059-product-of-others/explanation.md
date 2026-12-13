## What the problem asks

For each position, multiply everything **except** that position.

## Why not divide?

"Multiply everything, then divide by `numbers[i]`" breaks when the list contains a 0. So we need another way.

## The idea: left products × right products

The product of everything except position `i` is:

> (product of everything **left** of i) × (product of everything **right** of i)

We can get all the left products in one pass and all the right products in a second pass:

1. **Left pass:** walk forward with a running product `left`. Before multiplying in `numbers[i]`, store `left` in `result[i]` (it is the product of items `0..i-1`).
2. **Right pass:** walk backwards with a running product `right`, and multiply it into `result[i]` before including `numbers[i]`.

## Walk through an example

`[1, 2, 3, 4]`

| i | left product | right product | result |
| --- | --- | --- | --- |
| 0 | 1 | 2·3·4 = 24 | 24 |
| 1 | 1 | 3·4 = 12 | 12 |
| 2 | 1·2 = 2 | 4 | 8 |
| 3 | 1·2·3 = 6 | 1 | 6 |

## Common mistakes

- Multiplying `numbers[i]` into the running product **before** storing it (that includes the item itself).
- Two nested loops: correct, but O(n²).
- Division with special cases for zeros: easy to get wrong when there are two zeros.

## Full solution

```python
def product_of_others(numbers):
    n = len(numbers)
    result = [1] * n
    left = 1
    for i in range(n):
        result[i] = left
        left *= numbers[i]
    right = 1
    for i in range(n - 1, -1, -1):
        result[i] *= right
        right *= numbers[i]
    return result
```

## How fast is it?

- **Time:** O(n): two passes.
- **Extra memory:** O(1) extra besides the output.
