## What the problem asks

Rotating right by 1 takes the last item and puts it at the front. Rotating by `k` does that `k` times.

## The idea

1. Rotating a list of length n by n puts everything back where it started. So only `k % n` matters: rotating `[1, 2, 3]` by 4 is the same as by 1.
2. After rotating by `k`, the **last k items** come first, followed by the rest. With slices: `items[-k:] + items[:-k]`.

## Watch out for k = 0

`items[-0:]` is the **whole** list (because `-0` is just `0`), and `items[:-0]` is empty. So for `k == 0` we return a copy of the list directly.

## Walk through an example

`[1, 2, 3, 4, 5]`, k = 2 → `items[-2:]` is `[4, 5]`, `items[:-2]` is `[1, 2, 3]` → `[4, 5, 1, 2, 3]`.

## Common mistakes

- Not using `k % n`: big values of `k` either crash or rotate the wrong amount.
- Dividing by zero (`k % 0`) for an empty list.
- Rotating one step at a time `k` times: correct but O(n·k).

## Full solution

```python
def rotate_right(items, k):
    if not items:
        return []
    k %= len(items)
    return items[-k:] + items[:-k] if k else list(items)
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(n) for the new list.
