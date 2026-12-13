Each meeting is `[start, end]`. A meeting uses a room from `start` up to (but not including) `end`, so a meeting ending at 10 and one starting at 10 can share a room.

Write `rooms_needed(meetings)` that returns the smallest number of rooms needed so that no two meetings in the same room overlap.

**Example**

```python
rooms_needed([[0, 30], [5, 10], [15, 20]])  # 2
rooms_needed([[7, 10], [2, 4]])             # 1
```
