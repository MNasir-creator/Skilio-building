## What the problem asks

Split the numbers into two groups with equal sums. That means one group must add up to exactly **half of the total**.

## The idea: which sums can a subset make?

1. If the total is odd, it cannot be halved → `False`.
2. Otherwise we need a subset that sums to `target = total // 2`.

Keep the set of all sums that some subset of the numbers seen so far can make. Start with `{0}` (the empty group). For each new number `x`, every old sum `s` can either skip `x` or take it, so the new set is the old set plus `{s + x}`.

At the end, check whether `target` is in the set.

## The bit trick (used below)

A Python integer can act as a row of on/off switches: bit `s` is on if sum `s` is reachable. Then "add `x` to every reachable sum" is just a shift: `reachable << x`. Combining with `|` (OR) keeps the old sums too:

```python
reachable |= reachable << x
```

Start with `reachable = 1` (only bit 0, the empty sum). This is the same idea as the set, but much faster.

## Walk through an example

`[1, 5, 11, 5]`, total 22, target 11.

| x | reachable sums |
| --- | --- |
| start | {0} |
| 1 | {0, 1} |
| 5 | {0, 1, 5, 6} |
| 11 | {0, 1, 5, 6, 11, 12, 16, 17} |
| 5 | ... includes 11 ✓ |

## Common mistakes

- Trying a greedy approach (always put the next number in the smaller group): it fails on many inputs.
- Checking every subset: 2ⁿ subsets.

## Full solution

```python
def can_halve(numbers):
    total = sum(numbers)
    if total % 2:
        return False
    target = total // 2
    reachable = 1
    for x in numbers:
        reachable |= reachable << x
    return bool(reachable >> target & 1)
```

## How fast is it?

- **Time:** O(n × total) bit operations (very fast in practice with integers as bit sets).
- **Extra memory:** O(total) bits.
