Numbers arrive one at a time. Write `running_medians(stream)` that returns a list of floats: after each number arrives, the **median** of all numbers so far.

- With an odd count, the median is the middle value.
- With an even count, it is the average of the two middle values.

Streams can have 50,000 numbers, so re-sorting after every number is too slow.

**Example**

```python
running_medians([5, 15, 1, 3])  # [5.0, 10.0, 5.0, 4.0]
```
