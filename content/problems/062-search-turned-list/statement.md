A sorted list of **distinct** numbers was "turned": some items from the front were moved to the back, keeping their order. For example `[0, 1, 2, 4, 5, 6, 7]` might become `[4, 5, 6, 7, 0, 1, 2]`.

Write `search_turned(numbers, target)` that returns the index of `target`, or `-1`. Your solution must run in O(log n).

**Example**

```python
search_turned([4, 5, 6, 7, 0, 1, 2], 0)  # 4
search_turned([4, 5, 6, 7, 0, 1, 2], 3)  # -1
```
