## What the problem asks

Build the triangle row by row until you reach row `k`.

## The idea

Each new row is:

- a `1` at the start,
- then the sums of each pair of neighbours in the previous row,
- then a `1` at the end.

Starting from `[1]`, do that `k` times.

## Walk through an example

| row | build | result |
| --- | --- | --- |
| 0 | start | [1] |
| 1 | [1] + [] + [1] | [1, 1] |
| 2 | [1] + [1+1] + [1] | [1, 2, 1] |
| 3 | [1] + [1+2, 2+1] + [1] | [1, 3, 3, 1] |

## Good to know

Row `k` lists the binomial coefficients "k choose i", the number of ways to choose `i` things from `k`. That is why `math.comb(k, i)` gives the same numbers. It also explains why the triangle appears in probability and in expanding `(a + b) ** k`.

## Common mistakes

- Off-by-one: row 0 is `[1]`, not `[1, 1]`.
- Forgetting the two outer 1s.

## Full solution

```python
def triangle_row(k):
    row = [1]
    for _ in range(k):
        row = [1] + [row[i] + row[i + 1] for i in range(len(row) - 1)] + [1]
    return row
```

## How fast is it?

- **Time:** O(k²): row j has j + 1 numbers and we build k rows.
- **Extra memory:** O(k) for the current row.
