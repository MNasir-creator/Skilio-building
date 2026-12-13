A *subsequence* keeps some items of a list in their original order (they do not need to be next to each other).

Write `longest_rising(numbers)` that returns the length of the longest **strictly increasing** subsequence. Lists can have up to 5,000 numbers, so aim for better than O(n²).

**Example**

```python
longest_rising([10, 9, 2, 5, 3, 7, 101, 18])  # 4   (2, 3, 7, 18)
longest_rising([7, 7, 7])                     # 1
```
