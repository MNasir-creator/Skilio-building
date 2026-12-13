## What the problem asks

Find the value at position `k` if every cell of the times table were sorted. Building a 30,000 × 30,000 table (900 million cells) is impossible.

## The idea: binary search on the value

For a value `x`, how many cells are `<= x`? Row `r` contains `r, 2r, 3r, ..., n·r`, so it has `min(x // r, n)` values that are `<= x`. Summing over rows takes O(m).

This count grows as `x` grows. The answer is the **smallest** `x` whose count is at least `k`. Binary search between 1 and `m × n`.

Why is the smallest such `x` really **in** the table? If `x` were not a table value, then `x − 1` would have the same count and would also qualify, so `x` would not be the smallest.

Using the smaller side as `m` makes each count cheaper.

## Walk through an example

3 × 3 table, `k = 5`:

| mid | count of values ≤ mid | ≥ 5? |
| --- | --- | --- |
| 5 | 3 + 2 + 1 = 6 | yes |
| 3 | 3 + 1 + 1 = 5 | yes |
| 2 | 2 + 1 + 0 = 3 | no |

Answer **3**.

## Common mistakes

- Building and sorting the table.
- Forgetting the `min(..., n)` cap: row 1 has only `n` values.
- Searching positions instead of values.

## Full solution

```python
def kth_in_table(m, n, k):
    if m > n:
        m, n = n, m
    low, high = 1, m * n
    while low < high:
        mid = (low + high) // 2
        count = 0
        for row in range(1, m + 1):
            count += min(mid // row, n)
        if count >= k:
            high = mid
        else:
            low = mid + 1
    return low
```

## How fast is it?

- **Time:** O(min(m, n) × log(m × n)).
- **Extra memory:** O(1).
