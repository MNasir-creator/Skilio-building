## What the problem asks

The full set is `0..n` (that is n + 1 numbers). We have n of them. Which one is gone?

## The idea: use the sum

The sum of `0 + 1 + 2 + ... + n` has a famous formula: **n × (n + 1) / 2**. If we subtract the sum of the tickets we actually have, what is left is exactly the missing ticket.

Note that `n` is the number of tickets we **have** (`len(tickets)`), which is also the largest number that should be in the box.

## Walk through an example

`[3, 0, 1]`: n = 3, expected sum = 3 × 4 / 2 = 6, actual sum = 4, missing = 6 − 4 = **2**.

## Other good ways

- Put the tickets in a set and check `0, 1, ..., n` one by one: O(n) time, O(n) memory.
- XOR trick: XOR all numbers `0..n` with all tickets. Equal numbers cancel out (`a ^ a == 0`), leaving the missing one. O(1) memory and no big sums.
- Sorting and looking for the first gap works but is O(n log n).

## Common mistakes

- Using `n = max(tickets)`: if the missing ticket is the last one (`[0, 1]` → 2), `max` is 1 and the formula is wrong.
- Using `/` instead of `//` gives a float like `6.0`; the answer must be a whole number.

## Full solution

```python
def missing_ticket(tickets):
    n = len(tickets)
    expected = n * (n + 1) // 2
    return expected - sum(tickets)
```

## How fast is it?

- **Time:** O(n) to add up the tickets.
- **Extra memory:** O(1).
