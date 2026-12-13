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

We check **before** storing `x`, so a number is never paired with itself (for target 6 and `x = 3`, the single 3 does not count twice).

## Walk through an example

`[3, 2, 4]`, target 6:

| j | x | need | position before | result |
| --- | --- | --- | --- | --- |
| 0 | 3 | 3 | {} | store 3→0 |
| 1 | 2 | 4 | {3:0} | store 2→1 |
| 2 | 4 | 2 | {3:0, 2:1} | found 2 at 1 → `[1, 2]` |

## Common mistakes

- Storing first, then checking: `[3, 2, 4]` with target 6 would return `[0, 0]`.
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
