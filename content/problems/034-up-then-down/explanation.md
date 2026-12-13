## What the problem asks

Walking along the heights, you must climb (each step higher than the last), reach one top, and then descend (each step lower). No flat steps, and you must actually climb **and** descend.

## The idea: walk up, then walk down

1. Start at position 0 and walk forward **while the next height is higher**. Where you stop is the peak.
2. If the peak is at the very start (you never climbed) or at the very end (you never descended), it is not a mountain.
3. From the peak, walk forward **while the next height is lower**.
4. It is a mountain only if this second walk reaches the last item.

Flat steps stop both walks, so `[3, 5, 5]` stops at the first 5 and the down-walk cannot continue.

## Walk through an example

`[0, 3, 2, 1]`: climb 0 → 3 (stop, next is lower). Peak at index 1, not first or last. Descend 3 → 2 → 1, reaching the end → **True**.

## Common mistakes

- Using `<=` or `>=`, which lets flat steps through.
- Forgetting lists with fewer than 3 items.
- Accepting a list that only goes down, like `[3, 2, 1]` (peak at index 0).

## Full solution

```python
def is_mountain(heights):
    n = len(heights)
    i = 0
    while i + 1 < n and heights[i] < heights[i + 1]:
        i += 1
    if i == 0 or i == n - 1:
        return False
    while i + 1 < n and heights[i] > heights[i + 1]:
        i += 1
    return i == n - 1
```

## How fast is it?

- **Time:** O(n): one walk across the list.
- **Extra memory:** O(1).
