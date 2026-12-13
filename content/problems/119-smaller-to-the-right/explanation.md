## What the problem asks

For each position, count the smaller values that come later. Doing it pair by pair is O(n²).

## The idea: walk from the right, keep counts of what you have seen

Walk from the **end** of the list to the start. At each number `x`, everything we have already seen is to its right. So we need: "how many of the values seen so far are smaller than `x`?", and then we add `x` to the seen values.

That needs a structure that supports two fast operations:

- add one value,
- count values below a threshold.

## A Fenwick tree (binary indexed tree)

A Fenwick tree stores counts so that both operations take O(log n):

1. **Compress values to ranks** 1..m (the smallest value gets rank 1), so the tree can be a small list.
2. **Count below rank r**: add `tree[r − 1]`, then jump `r -= r & -r` (removes the lowest set bit) until 0.
3. **Add at rank r**: `tree[r] += 1`, then jump `r += r & -r` until past the end.

`r & -r` is the lowest set bit of `r`; it decides which range each slot of the tree covers.

## Walk through an example

`[5, 2, 6, 1]` from the right (ranks 1, 2, 5, 6 → 1, 2, 3, 4):

| x | smaller seen | add |
| --- | --- | --- |
| 1 | 0 | {1} |
| 6 | 1 (the 1) | {1, 6} |
| 2 | 1 (the 1) | {1, 2, 6} |
| 5 | 2 (1, 2) | |

Reversed: `[2, 1, 1, 0]`.

## Other approaches

- **Merge sort**: while merging, count how many items from the right half jump ahead of each left item.
- `bisect.insort` into a sorted list: simple, but inserting is O(n) each time.

## Common mistakes

- Counting `<=` instead of `<` (equal values must not count).
- Forgetting to reverse the answers at the end.

## Full solution

```python
def smaller_after(numbers):
    ranks = {v: i + 1 for i, v in enumerate(sorted(set(numbers)))}
    size = len(ranks)
    tree = [0] * (size + 1)
    result = []
    for x in reversed(numbers):
        r = ranks[x] - 1
        count = 0
        while r > 0:
            count += tree[r]
            r -= r & -r
        result.append(count)
        r = ranks[x]
        while r <= size:
            tree[r] += 1
            r += r & -r
    return result[::-1]
```

## How fast is it?

- **Time:** O(n log n).
- **Extra memory:** O(n).
