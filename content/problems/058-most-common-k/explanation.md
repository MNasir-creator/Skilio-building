## What the problem asks

Count every value, then list the most frequent ones, breaking ties by the smaller value.

## The idea

1. **Count**: a dictionary `counts` maps each value to how often it appears.
2. **Rank**: sort the distinct values with the key `(-count, value)`.
   - Python sorts tuples item by item.
   - `-count` puts higher counts first (sorting is from small to large, and -3 < -2).
   - If counts are equal, the second item `value` puts the smaller value first.
3. Take the first `k`.

## Walk through an example

`[4, 4, 5, 5, 6]`, k = 2 → counts `{4: 2, 5: 2, 6: 1}` → keys `(-2, 4)`, `(-2, 5)`, `(-1, 6)` → sorted `[4, 5, 6]` → `[4, 5]`.

## Faster for huge inputs

Sorting all distinct values is O(m log m). Two well-known alternatives:

- `heapq.nsmallest(k, counts, key=lambda v: (-counts[v], v))` is O(m log k).
- **Bucket sort**: make a list of buckets indexed by count (counts are at most n) and read buckets from the highest count down: O(n).

## Common mistakes

- Ignoring the tie rule, so equal counts come out in a random order.
- `sorted(..., reverse=True)` on `(count, value)`: that puts the **larger** value first on ties.

## Full solution

```python
def top_k(values, k):
    counts = {}
    for v in values:
        counts[v] = counts.get(v, 0) + 1
    ranked = sorted(counts, key=lambda v: (-counts[v], v))
    return ranked[:k]
```

## How fast is it?

- **Time:** O(n + m log m) for n values with m different ones.
- **Extra memory:** O(m).
