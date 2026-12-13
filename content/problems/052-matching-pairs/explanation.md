## What the problem asks

Count how many ways you can pick two different positions holding equal values.

## The idea: each new item pairs with every earlier copy

When we reach an item `x`, it forms a new pair with **every earlier** item equal to `x`. So if we have already seen `x` three times, this new `x` adds 3 pairs.

Keep a dictionary `seen` of how many times each value has appeared so far:

1. Add `seen[x]` (the earlier copies) to the answer.
2. Then increase `seen[x]` by 1.

## Walk through an example

`[1, 2, 3, 1, 1, 3]`

| x | earlier copies | pairs so far |
| --- | --- | --- |
| 1 | 0 | 0 |
| 2 | 0 | 0 |
| 3 | 0 | 0 |
| 1 | 1 | 1 |
| 1 | 2 | 3 |
| 3 | 1 | **4** |

## A formula version

If a value appears `c` times, it makes `c × (c − 1) / 2` pairs. Count each value with `collections.Counter`, then add up that formula for every count.

## Common mistakes

- Increasing the count **before** adding it, which counts each item paired with itself.
- Two nested loops: correct, but O(n²).

## Full solution

```python
def matching_pairs(items):
    seen = {}
    pairs = 0
    for x in items:
        pairs += seen.get(x, 0)
        seen[x] = seen.get(x, 0) + 1
    return pairs
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(k) for k different values.
