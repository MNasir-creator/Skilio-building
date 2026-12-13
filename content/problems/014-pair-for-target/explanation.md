## What the problem asks

Find two numbers in the list whose sum is `target` and return their positions (indexes), smaller position first.

## The slow way

Try every pair `(i, j)` with two loops. That is correct, but for a list of 10,000 numbers it checks about 50 million pairs. That is O(n²).

## The fast idea: remember what you have seen

When we stand at number `x`, the partner we need is `need = target - x`. If we have already seen `need` earlier in the list, we are done. A dictionary from **value → position** answers "have I seen it, and where?" in O(1).

## Step by step

1. `position = {}` (empty).
2. For each index `j` and value `x`:
   - compute `need = target - x`;
   - if `need` is in `position`, return `[position[need], j]`;
   - otherwise store `position[x] = j`.

We check **before** storing `x`, so a number is never paired with itself (for target 4 and `x = 2`, the single 2 does not count twice).

## Walk through an example

`[2, 5, 1, 3]`, target 4:

| j | x | need | position before | result |
| --- | --- | --- | --- | --- |
| 0 | 2 | 2 | {} | store 2→0 |
| 1 | 5 | -1 | {2:0} | store 5→1 |
| 2 | 1 | 3 | {2:0, 5:1} | store 1→2 |
| 3 | 3 | 1 | {2:0, 5:1, 1:2} | found 1 at 2 → `[2, 3]` |

## Common mistakes

- Storing first, then checking: `[2, 5, 1, 3]` with target 4 would return `[0, 0]`.
- Sorting the list first: that loses the original positions.
- Returning values instead of positions.

## Full solution

```python
def pair_for_target(numbers, target):
    position = {}
    for j, x in enumerate(numbers):
        need = target - x
        if need in position:
            return [position[need], j]
        position[x] = j
    return []
```

## How fast is it?

- **Time:** O(n): one pass with O(1) dictionary lookups.
- **Extra memory:** O(n) for the dictionary.
