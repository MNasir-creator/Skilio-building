## What the problem asks

Each output item is "everything so far added up". This is called a **prefix sum** and it is used everywhere: bank balances, step counters, and many harder problems (like quickly finding the sum of any slice).

## The idea

Keep one running `total`. For each number, add it to the total and write the total down.

## Why not `sum(numbers[:i+1])` for each i?

That recomputes the sum from the start every time: 1 + 2 + 3 + ... + n additions, which is O(n²). Reusing the previous total makes it O(n).

## Walk through an example

`[1, 2, 3, 4]` → total 1, then 3, then 6, then 10 → `[1, 3, 6, 10]`.

## Common mistakes

- Appending before adding, which gives `[0, 1, 3, 6]` (shifted by one).
- Changing `numbers` in place when the caller still needs the original.

**Tip:** `itertools.accumulate(numbers)` does exactly this: `list(accumulate(numbers))`.

## Full solution

```python
def running_total(numbers):
    totals = []
    total = 0
    for x in numbers:
        total += x
        totals.append(total)
    return totals
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(n) for the output list.
