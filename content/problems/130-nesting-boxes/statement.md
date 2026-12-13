Each box is `[width, height]`. Box A fits inside box B if A's width **and** height are both **strictly smaller** than B's. Boxes cannot be rotated.

Write `most_nested(boxes)` that returns the largest number of boxes you can put inside each other like a set of dolls. There can be 6,000 boxes.

**Example**

```python
most_nested([[5, 4], [6, 4], [6, 7], [2, 3]])  # 3   ([2,3] → [5,4] → [6,7])
most_nested([[1, 1], [1, 1], [1, 1]])          # 1
```
