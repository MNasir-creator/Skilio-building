## What the problem asks

Remove exactly one smallest and one largest score, then average what is left.

## The idea

You do not need to actually remove anything:

- the sum of the remaining scores is `sum(scores) - min(scores) - max(scores)`,
- the number of remaining scores is `len(scores) - 2`.

Divide one by the other.

If the lowest score appears twice (like `[3, 3, 9, 6]`), only **one** copy is dropped, which matches subtracting `min` once.

## Walk through an example

`[4, 8, 6, 10]` → sum 28, minus 4 and 10 → 14, divided by 2 → **7.0**.

## Common mistakes

- Removing **every** copy of the min and max (for `[5, 5, 5]` nothing would be left).
- Dividing by `len(scores)` instead of `len(scores) - 2`.
- Integer division `//` instead of `/`: the answer must be a float like `6.5`.

Sorting and taking `sorted(scores)[1:-1]` is also correct and very readable (O(n log n)).

## Full solution

```python
def fair_average(scores):
    total = sum(scores) - min(scores) - max(scores)
    return total / (len(scores) - 2)
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(1).
