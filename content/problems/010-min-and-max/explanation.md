## What the problem asks

Return two numbers: the smallest and the largest in the list. The list always has at least one number.

## The idea

Remember the best values seen so far. Start both from the **first** number (not from 0: if every number is negative, 0 would be wrong). Then look at each other number once:

- if it is smaller than the current smallest, it becomes the new smallest;
- otherwise, if it is larger than the current largest, it becomes the new largest.

The `elif` is safe: a number that just became the new smallest cannot also be the new largest, because the largest is always at least the smallest.

## Walk through an example

`[4, -2, 9, 0]`

| x | smallest | largest |
| --- | --- | --- |
| start | 4 | 4 |
| -2 | -2 | 4 |
| 9 | -2 | 9 |
| 0 | -2 | 9 |

Answer: `[-2, 9]`.

## Common mistakes

- Starting with `smallest = 0` or `largest = 0`. For `[5, 8]` the smallest would wrongly be 0.
- Returning a tuple `(a, b)`. That works in Python too, but the task asks for a list.
- In real code, `[min(numbers), max(numbers)]` is perfectly fine; it reads the list twice, which is still O(n).

## Full solution

```python
def min_max(numbers):
    smallest = largest = numbers[0]
    for x in numbers[1:]:
        if x < smallest:
            smallest = x
        elif x > largest:
            largest = x
    return [smallest, largest]
```

## How fast is it?

- **Time:** O(n): one pass.
- **Extra memory:** O(1).
