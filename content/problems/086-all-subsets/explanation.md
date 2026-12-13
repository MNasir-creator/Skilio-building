## What the problem asks

A set of n items has 2ⁿ subsets (each item is either in or out). List them all.

## The idea: backtracking with a "start" position

To avoid listing `[1, 2]` and `[2, 1]` separately, only ever add items **to the right** of the last one added.

`build(start)`:

1. The current selection is itself a subset: save a copy.
2. For each position `i` from `start` onwards: add `items[i]`, call `build(i + 1)`, then remove it again.

Starting from a sorted list, the subsets come out in exactly the sorted order the task asks for: `[]`, `[1]`, `[1, 2]`, `[1, 2, 3]`, `[1, 3]`, `[2]`, ...

## Another way: counting in binary

Number the subsets 0 to 2ⁿ − 1. Bit `i` of the number says whether item `i` is in the subset. `mask >> i & 1` reads that bit. Then sort the result.

## Walk through an example

`[1, 2, 3]`:

```
[] → [1] → [1,2] → [1,2,3]
          → [1,3]
   → [2] → [2,3]
   → [3]
```

## Common mistakes

- Saving the list object instead of a copy.
- Starting the loop at 0 each time, which creates repeats and orderings like `[2, 1]`.

## Full solution

```python
def all_subsets(items):
    items = sorted(items)
    result = []
    current = []

    def build(start):
        result.append(current[:])
        for i in range(start, len(items)):
            current.append(items[i])
            build(i + 1)
            current.pop()

    build(0)
    return result
```

## How fast is it?

- **Time:** O(n · 2ⁿ).
- **Extra memory:** O(n) besides the output.
