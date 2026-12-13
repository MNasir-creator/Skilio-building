## What the problem asks

Try pairs of walls; for each pair the amount is width × shorter height. Find the best pair.

## The slow way

Check all pairs: O(n²). Too slow for many walls.

## The idea: two pointers from the outside

Start with the two **outermost** walls: the widest possible tank. Then move one pointer inwards. Which one?

Always move the **shorter** wall. Here is why: the water is limited by the shorter wall. If we kept the shorter wall and moved the taller one inward, the width would shrink and the height could never go above the shorter wall, so the amount could only get **worse**. That means every tank using this shorter wall with a closer partner is no better than what we just measured, so we can safely throw the shorter wall away.

## Walk through an example

`[2, 7, 3, 6, 4, 8, 1, 5]`

| left | right | heights | water | move |
| --- | --- | --- | --- | --- |
| 0 | 7 | 2, 5 | 2 × 7 = 14 | left (2 is shorter) |
| 1 | 7 | 7, 5 | 5 × 6 = **30** | right |
| 1 | 6 | 7, 1 | 1 × 5 = 5 | right |
| 1 | 5 | 7, 8 | 7 × 4 = 28 | left |
| 2 | 5 | 3, 8 | 3 × 3 = 9 | left |
| 3 | 5 | 6, 8 | 6 × 2 = 12 | left |
| 4 | 5 | 4, 8 | 4 × 1 = 4 | left |

Best: **30**.

## Common mistakes

- Moving the **taller** wall: you can skip the best answer.
- Using the taller wall's height in the formula.

## Full solution

```python
def biggest_tank(heights):
    left, right = 0, len(heights) - 1
    best = 0
    while left < right:
        h = min(heights[left], heights[right])
        best = max(best, h * (right - left))
        if heights[left] < heights[right]:
            left += 1
        else:
            right -= 1
    return best
```

## How fast is it?

- **Time:** O(n): the pointers meet after n − 1 moves.
- **Extra memory:** O(1).
