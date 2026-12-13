Rocks move in a row. Each number in `rocks` is a rock: its size is the absolute value and its sign is its direction (positive moves **right**, negative moves **left**). All rocks move at the same speed.

When a right-moving rock meets a left-moving rock, the smaller one breaks. If they are the same size, both break. Rocks moving in the same direction never meet.

Write `after_crashes(rocks)` that returns the rocks left after all crashes, in order.

**Example**

```python
after_crashes([5, 10, -5])   # [5, 10]
after_crashes([8, -8])       # []
after_crashes([10, 2, -5])   # [10]
after_crashes([-2, -1, 1, 2])# [-2, -1, 1, 2]
```
