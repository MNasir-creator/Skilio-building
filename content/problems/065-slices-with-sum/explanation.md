## What the problem asks

Count all runs `numbers[i..j]` whose sum is `k`. Because numbers can be negative, a sliding window does not work (adding a number can make the sum go down).

## The idea: prefix sums + a dictionary

Let `total` be the running sum up to the current position. The sum of a run that **ends here** and starts after some earlier position is:

> current total − (running total at that earlier position)

We want this to equal `k`, so we need earlier totals equal to `total − k`. If we keep a dictionary `seen` that counts how many times each running total has appeared, then the number of runs ending here with sum `k` is `seen[total − k]`.

Start with `seen = {0: 1}`: the "empty prefix" before the list, so runs starting at position 0 are counted.

## Walk through an example

`[1, 2, 3]`, k = 3

| x | total | total − k | seen before | runs found | count |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 | -2 | {0:1} | 0 | 0 |
| 2 | 3 | 0 | {0:1, 1:1} | 1 ([1,2]) | 1 |
| 3 | 6 | 3 | {0:1, 1:1, 3:1} | 1 ([3]) | 2 |

## Common mistakes

- Using a sliding window: it only works when all numbers are positive.
- Forgetting `seen = {0: 1}`, which misses runs that start at the beginning.
- Adding the current total to `seen` **before** looking up `total - k` (when k = 0 that counts an empty run).

## Full solution

```python
def count_slices(numbers, k):
    seen = {0: 1}
    total = 0
    count = 0
    for x in numbers:
        total += x
        count += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return count
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(n) for the dictionary.
