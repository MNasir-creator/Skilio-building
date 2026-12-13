## What the problem asks

Find the smallest number of drops that is enough **in the worst case**. With one phone you have no choice: try floor 1, 2, 3, ... (if it breaks you cannot test again). With more phones you can take bigger steps.

## A direct DP (too slow for big inputs)

`need(p, n)` = drops needed with `p` phones and `n` floors to check. Drop from floor `k`:

- breaks → floors below: `need(p − 1, k − 1)`,
- survives → floors above: `need(p, n − k)`.

Take the worse case, then the best `k`. That is O(p × n²): too slow for 10,000 floors.

## Turn the question around

Instead of "how many drops for `n` floors?", ask:

> With `p` phones and `d` drops, how many floors can we fully check?

Call it `covered(p, d)`. Make the first drop on some floor:

- If it **breaks**, we still have `p − 1` phones and `d − 1` drops for the floors below: `covered(p − 1, d − 1)` floors.
- If it **survives**, we have `p` phones and `d − 1` drops for the floors above: `covered(p, d − 1)` floors.
- Plus the floor we dropped from.

> `covered(p, d) = covered(p − 1, d − 1) + covered(p, d − 1) + 1`

Increase `d` one at a time until `covered(phones, d) >= floors`. That `d` is the answer. `covered` grows very fast, so `d` stays small.

In code, one list is enough: update `p` from high to low, so `covered[p − 1]` still holds the value from the previous number of drops.

## Walk through an example

2 phones:

| drops | 1 phone | 2 phones |
| --- | --- | --- |
| 1 | 1 | 1 |
| 2 | 2 | 3 |
| 3 | 3 | 6 |

With 3 drops, 2 phones can check 6 floors → `fewest_drops(2, 6) = 3`. (Drop from 3; if it breaks, test 1 and 2; if not, drop from 5, and so on.)

## Common mistakes

- Binary search: with 2 phones and 100 floors, breaking the first phone at floor 50 leaves you testing 1 by 1, up to 50 drops. The answer is 14.
- The O(p × n²) DP times out on large inputs.

## Full solution

```python
def fewest_drops(phones, floors):
    covered = [0] * (phones + 1)
    drops = 0
    while covered[phones] < floors:
        drops += 1
        for p in range(phones, 0, -1):
            covered[p] = covered[p] + covered[p - 1] + 1
    return drops
```

## How fast is it?

- **Time:** O(phones × answer); the answer is at most floors and usually tiny.
- **Extra memory:** O(phones).
