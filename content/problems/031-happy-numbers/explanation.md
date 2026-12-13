## What the problem asks

Apply "sum of squared digits" again and again. Either the sequence reaches 1 (happy), or it repeats forever without reaching 1 (not happy).

## The key question: when do we stop?

The numbers quickly become small (a number with d digits goes to at most 81 × d), so the sequence must eventually **repeat**. Once a number comes back, the same steps will repeat forever.

So we remember every number we have seen in a set:

1. While `n` is not 1 and we have not seen `n` before: remember it and take the next step.
2. When the loop stops, we are either at 1 (happy) or at a repeat (not happy).

## Walk through an example

`n = 2` → 4 → 16 → 37 → 58 → 89 → 145 → 42 → 20 → **4** (seen before!) → not happy.

## Another way

The "tortoise and hare" trick: move one pointer one step at a time and another two steps at a time. If they meet at something other than 1, there is a loop. This uses O(1) memory.

## Common mistakes

- Looping with `while n != 1` only: unhappy numbers make the program run forever.
- Squaring the whole number instead of each digit.

## Full solution

```python
def is_happy(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = sum(int(d) ** 2 for d in str(n))
    return n == 1
```

## How fast is it?

- **Time:** O(log n) steps per round; the number of rounds is small because values shrink fast.
- **Extra memory:** O(number of distinct values seen), which stays small.
