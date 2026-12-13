## What the problem asks

Both lists are already sorted. We want one sorted list. This "merge" step is the heart of **merge sort**, one of the classic sorting algorithms.

## The idea: two fingers

Put one finger (`i`) at the start of `a` and one (`j`) at the start of `b`. The smallest remaining item overall is always under one of the two fingers, so:

1. Compare `a[i]` and `b[j]`.
2. Copy the smaller one to the result and move that finger forward.
3. Repeat until one list runs out.
4. Copy whatever is left of the other list (it is already sorted and all of it is larger).

## Walk through an example

`a = [1, 4, 7]`, `b = [2, 3, 9]`

| compare | take | merged |
| --- | --- | --- |
| 1 vs 2 | 1 | [1] |
| 4 vs 2 | 2 | [1, 2] |
| 4 vs 3 | 3 | [1, 2, 3] |
| 4 vs 9 | 4 | [1, 2, 3, 4] |
| 7 vs 9 | 7 | [1, 2, 3, 4, 7] |
| a is empty | add rest of b | [1, 2, 3, 4, 7, 9] |

## Common mistakes

- Forgetting the leftovers after the loop.
- Using `a.pop(0)`: it works but every `pop(0)` shifts the whole list, making it O(n²).
- `sorted(a + b)` is correct but O(n log n) and ignores that the inputs are already sorted.

## Full solution

```python
def merge_sorted(a, b):
    i = j = 0
    merged = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            merged.append(a[i])
            i += 1
        else:
            merged.append(b[j])
            j += 1
    merged.extend(a[i:])
    merged.extend(b[j:])
    return merged
```

## How fast is it?

- **Time:** O(n + m) for lists of length n and m.
- **Extra memory:** O(n + m) for the result.
