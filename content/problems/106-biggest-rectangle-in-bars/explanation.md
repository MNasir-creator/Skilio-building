## What the problem asks

A rectangle under the chart spans some bars `i..j`, and its height can be at most the **shortest** bar in that range. Find the largest area.

## Thinking per bar

For each bar, imagine the tallest rectangle that uses **its full height**. It can stretch left and right until it meets a **shorter** bar on each side. So we need, for every bar, "where is the next shorter bar on the left and on the right?" That is a job for a monotonic stack.

## The idea: a stack of rising bars

Keep a stack of `(start, height)` with heights increasing from bottom to top. Walk through the bars (plus an extra bar of height 0 at the end, which forces everything off the stack):

- While the top of the stack is **at least as tall** as the current bar, that taller bar cannot stretch any further right. Pop it and compute its rectangle: `height × (i − start)`.
- The current bar can stretch **left** to where the last popped bar started, so push `(start of last popped, current height)`.

Every bar is pushed and popped once: O(n).

## Walk through an example

`[2, 1, 5, 6, 2, 3]` + `[0]`

| i | h | popped (area) | stack after |
| --- | --- | --- | --- |
| 0 | 2 | – | (0,2) |
| 1 | 1 | (0,2): 2×1=2 | (0,1) |
| 2 | 5 | – | (0,1) (2,5) |
| 3 | 6 | – | (0,1) (2,5) (3,6) |
| 4 | 2 | (3,6): 6×1=6, (2,5): 5×2=**10** | (0,1) (2,2) |
| 5 | 3 | – | (0,1) (2,2) (5,3) |
| 6 | 0 | (5,3): 3, (2,2): 8, (0,1): 6 | (0,0) |

Answer **10**.

## Common mistakes

- Forgetting to empty the stack at the end (the extra 0 bar does it for you).
- Pushing the current index instead of the start of the last popped bar, which makes rectangles too narrow.
- Trying every pair `i, j`: O(n²).

## Full solution

```python
def biggest_rectangle(heights):
    stack = []
    best = 0
    for i, h in enumerate(heights + [0]):
        start = i
        while stack and stack[-1][1] >= h:
            index, height = stack.pop()
            best = max(best, height * (i - index))
            start = index
        stack.append((start, h))
    return best
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(n) for the stack.
