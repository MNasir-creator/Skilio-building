`hours[i]` is the time task `i` takes. The tasks must be done **in order**, split into exactly `days` consecutive groups (one group per day, every day gets at least one task). Write `smallest_busiest_day(hours, days)` that returns the smallest possible value of the **busiest day's** total.

`1 <= days <= len(hours)`, and there can be 18,000 tasks.

**Example**

```python
smallest_busiest_day([7, 2, 5, 10, 8], 2)  # 18   ([7, 2, 5] and [10, 8])
smallest_busiest_day([1, 2, 3, 4, 5], 2)  # 9
```
