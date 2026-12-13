## What the problem asks

Find the biggest all-ones rectangle. Trying every rectangle is O(R² × C²) rectangles, each checked cell by cell: far too slow.

## Step 1: turn each row into a histogram

For every row, compute `heights[c]`: how many `1`s are stacked **directly above and including** this row in column `c` (reset to 0 at a `0`).

```
row 0: 1 0 1 0 0
row 1: 2 0 2 1 1
row 2: 3 1 3 2 2
row 3: 4 0 0 3 0
```

Any all-ones rectangle has its bottom on some row. On that row, it is a rectangle **under the histogram**. So the answer is the largest rectangle in any of these histograms.

## Step 2: largest rectangle in a histogram with a stack

(This is the "biggest rectangle" problem.) Walk through the bars, keeping a stack of bars with increasing heights, each with the position where it **started**:

- When a lower bar arrives, the taller bars on the stack cannot extend further right. Pop them; each popped bar forms a rectangle `height × (i − start)`.
- The new bar can extend **left** to the start of the last bar it popped, so it takes that start.

A `0` added at the end clears the stack.

## Walk through an example

Row 2's histogram is `[3, 1, 3, 2, 2]`. The bars `3, 2, 2` at columns 2–4 give height 2 × width 3 = **6**, which is the answer.

## Common mistakes

- Forgetting to reset the height to 0 at a `"0"`.
- Forgetting the extra 0 at the end, leaving bars on the stack.
- Only checking squares.

## Full solution

```python
def largest_block(grid):
    if not grid or not grid[0]:
        return 0
    cols = len(grid[0])
    heights = [0] * cols
    best = 0
    for row in grid:
        for c in range(cols):
            heights[c] = heights[c] + 1 if row[c] == "1" else 0
        stack = []
        for i, h in enumerate(heights + [0]):
            start = i
            while stack and stack[-1][1] >= h:
                start, height = stack.pop()
                best = max(best, height * (i - start))
            stack.append((start, h))
    return best
```

## How fast is it?

- **Time:** O(R × C): each row's histogram is processed in O(C).
- **Extra memory:** O(C).
