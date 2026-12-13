## What the problem asks

List all n! (n factorial) arrangements. For 3 items that is 6, for 6 items 720.

## The idea: backtracking

Build an arrangement one position at a time:

1. If the arrangement is complete, save a **copy** of it.
2. Otherwise, try each item that is not used yet:
   - mark it as used and add it,
   - **recurse** to fill the next position,
   - then undo: remove it and mark it unused again (this "undo" step is the *backtracking*).

If we start from a **sorted** list and always try items from left to right, the arrangements come out in sorted order automatically.

## Walk through an example

`[1, 2, 3]`:

```
start []
├─ 1 → [1]
│  ├─ 2 → [1,2] → 3 → [1,2,3] ✓
│  └─ 3 → [1,3] → 2 → [1,3,2] ✓
├─ 2 → [2] → [2,1,3] ✓, [2,3,1] ✓
└─ 3 → [3] → [3,1,2] ✓, [3,2,1] ✓
```

## Common mistakes

- Saving `current` itself instead of `current[:]`: every saved list is the same object, which ends up empty.
- Forgetting the undo step, so items stay "used" for later branches.
- The output size is n!, so no method can be faster than O(n · n!).

## Full solution

```python
def all_orders(items):
    items = sorted(items)
    result = []
    used = [False] * len(items)
    current = []

    def build():
        if len(current) == len(items):
            result.append(current[:])
            return
        for i, x in enumerate(items):
            if not used[i]:
                used[i] = True
                current.append(x)
                build()
                current.pop()
                used[i] = False

    build()
    return result
```

## How fast is it?

- **Time:** O(n · n!): there are n! arrangements, each of length n.
- **Extra memory:** O(n) besides the output (the recursion depth).
