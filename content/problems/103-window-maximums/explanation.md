## What the problem asks

For each of the `n − k + 1` window positions, report the maximum.

## The slow way

`max(numbers[i:i + k])` for each position is O(n × k).

## The idea: a deque of "candidates"

A **deque** (double-ended queue) lets us add and remove at both ends in O(1). We keep **indexes** in it such that their values are in **decreasing** order from front to back. The front is always the maximum of the current window.

For each new index `i` with value `x`:

1. **Remove weaker candidates from the back**: while the value at the back is `<= x`, pop it. Those values can **never** be a maximum again: `x` is at least as big and stays in the window longer.
2. Add `i` at the back.
3. **Remove the expired front**: if the front index has slid out of the window (`<= i − k`), pop it.
4. Once the first full window is reached (`i >= k − 1`), the front is the answer for this window.

Every index enters and leaves the deque once, so the total work is O(n).

## Walk through an example

`[1, 3, -1, -3, 5, 3, 6, 7]`, k = 3 (deque shown as values)

| i | x | deque after | output |
| --- | --- | --- | --- |
| 0 | 1 | [1] | |
| 1 | 3 | [3] | |
| 2 | -1 | [3, -1] | 3 |
| 3 | -3 | [3, -1, -3] | 3 |
| 4 | 5 | [5] | 5 |
| 5 | 3 | [5, 3] | 5 |
| 6 | 6 | [6] | 6 |
| 7 | 7 | [7] | 7 |

## Common mistakes

- Storing values instead of indexes (you then cannot tell when the front has left the window).
- Using a plain list with `pop(0)`: each pop is O(n).
- A heap also works (O(n log n)) if you lazily discard expired tops.

## Full solution

```python
from collections import deque


def window_maxima(numbers, k):
    window = deque()
    result = []
    for i, x in enumerate(numbers):
        while window and numbers[window[-1]] <= x:
            window.pop()
        window.append(i)
        if window[0] <= i - k:
            window.popleft()
        if i >= k - 1:
            result.append(numbers[window[0]])
    return result
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(k) for the deque.
