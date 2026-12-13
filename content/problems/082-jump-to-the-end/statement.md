You stand on the first item of `jumps`. From position `i` you may jump **up to** `jumps[i]` steps forward.

Write `can_reach_end(jumps)` that returns `True` if you can reach the last position.

**Example**

```python
can_reach_end([2, 3, 1, 1, 4])  # True
can_reach_end([3, 2, 1, 0, 4])  # False  (you always land on the 0)
```
