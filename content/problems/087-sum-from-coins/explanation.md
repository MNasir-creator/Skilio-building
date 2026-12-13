## What the problem asks

Find every multiset of values whose sum is `target`. `[2, 2, 3]` and `[3, 2, 2]` count as the same combination.

## The idea: backtracking that never goes left

`build(start, remaining)` chooses the next value from position `start` onwards:

1. If `remaining == 0`, the current combination is complete: save a copy.
2. Otherwise try each value `values[i]` for `i >= start`:
   - add it,
   - recurse with `build(i, remaining − v)`; note `i`, not `i + 1`, because the same value may be used again,
   - remove it.

Never choosing a value to the **left** of the previous one keeps each combination in increasing order and prevents repeats.

**Pruning:** since `values` is sorted, once a value is bigger than `remaining`, all later values are too, so we `break`.

## Walk through an example

`values = [2, 3, 6, 7]`, target 7:

```
2 → rem 5 → 2 → rem 3 → 2 → rem 1 (2 too big, stop)
                      → 3 → rem 0 ✓ [2, 2, 3]
          → 3 → rem 2 (3 too big, stop)
3 → rem 4 → 3 → rem 1 (stop)
6 → rem 1 (stop)
7 → rem 0 ✓ [7]
```

## Common mistakes

- Recursing with `i + 1`: each value could be used only once.
- Restarting at 0: you get `[2, 2, 3]`, `[2, 3, 2]` and `[3, 2, 2]`.

## Full solution

```python
def ways_to_total(values, target):
    values = sorted(values)
    result = []
    current = []

    def build(start, remaining):
        if remaining == 0:
            result.append(current[:])
            return
        for i in range(start, len(values)):
            v = values[i]
            if v > remaining:
                break
            current.append(v)
            build(i, remaining - v)
            current.pop()

    build(0, target)
    return result
```

## How fast is it?

- **Time:** Exponential in the worst case (the answer itself can be huge), but pruning keeps it fast for normal inputs.
- **Extra memory:** O(target / smallest value) for the recursion depth.
