## What the problem asks

For each position, look left and right for the letter and take the closer one.

## The idea: two sweeps

The nearest copy is either the closest one **on the left** or the closest one **on the right**.

1. **Left to right:** remember the last position where we saw the letter. The distance to it is `i - last`.
2. **Right to left:** do the same from the other side (distance `last - i`), and keep the smaller of the two distances.

Positions with no letter on one side keep the value from the other sweep (we start every value at `n`, which is bigger than any real distance).

## Walk through an example

`"loveleetcode"`, letter `e` (at 3, 5, 6, 11):

- left sweep: `[n, n, n, 0, 1, 0, 0, 1, 2, 3, 4, 0]`
- right sweep: `[3, 2, 1, 0, 1, 0, 0, 4, 3, 2, 1, 0]`
- minimum: `[3, 2, 1, 0, 1, 0, 0, 1, 2, 2, 1, 0]`

## Common mistakes

- For each position, scanning the whole text for the closest letter: correct but O(n²).
- Only doing one sweep (positions before the first letter get no value).

## Full solution

```python
def distance_to(text, letter):
    n = len(text)
    result = [n] * n
    last = None
    for i in range(n):
        if text[i] == letter:
            last = i
        if last is not None:
            result[i] = i - last
    last = None
    for i in range(n - 1, -1, -1):
        if text[i] == letter:
            last = i
        if last is not None:
            result[i] = min(result[i], last - i)
    return result
```

## How fast is it?

- **Time:** O(n): two passes.
- **Extra memory:** O(n) for the result.
