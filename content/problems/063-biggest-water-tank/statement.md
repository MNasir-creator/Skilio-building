`heights[i]` is the height of a wall at position `i`. Choose two walls; together with the ground they form a tank. The water it holds is

> (distance between the walls) × (height of the **shorter** wall)

Write `biggest_tank(heights)` that returns the largest amount of water any two walls can hold. With fewer than two walls, return `0`.

**Example**

```python
biggest_tank([2, 7, 3, 6, 4, 8, 1, 5])  # 30   (walls at 1 and 7: 5 × 6)
biggest_tank([1, 1])                    # 1
```
