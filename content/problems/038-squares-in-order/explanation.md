## What the problem asks

Squaring breaks the order when there are negative numbers: `-4` is smallest, but `16` is not the smallest square.

## The idea: the biggest square is at one of the two ends

In a sorted list, the number with the largest **size** (absolute value) is either the first item (a big negative) or the last item (a big positive). So the largest square always comes from one end.

Use two pointers, `left` and `right`, and fill the result **from the back**:

1. Compare `abs(numbers[left])` and `abs(numbers[right])`.
2. Put the bigger one's square in the current last free spot of the result.
3. Move that pointer inwards.

## Walk through an example

`[-4, -1, 0, 3, 10]`

| left | right | bigger | result (filled from the back) |
| --- | --- | --- | --- |
| -4 | 10 | 10 | [_, _, _, _, 100] |
| -4 | 3 | -4 | [_, _, _, 16, 100] |
| -1 | 3 | 3 | [_, _, 9, 16, 100] |
| -1 | 0 | -1 | [_, 1, 9, 16, 100] |
| 0 | 0 | 0 | [0, 1, 9, 16, 100] |

## Common mistakes

- Filling from the front: the smallest square is somewhere in the middle, which is hard to find.
- `sorted(x * x for x in numbers)` is correct and short, but O(n log n) instead of O(n).

## Full solution

```python
def sorted_squares(numbers):
    n = len(numbers)
    result = [0] * n
    left, right = 0, n - 1
    for pos in range(n - 1, -1, -1):
        if abs(numbers[left]) > abs(numbers[right]):
            result[pos] = numbers[left] ** 2
            left += 1
        else:
            result[pos] = numbers[right] ** 2
            right -= 1
    return result
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(n) for the result.
