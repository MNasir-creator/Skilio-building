A machine runs one task per time unit. `tasks` is a list of task names (letters), and the same task must wait at least `gap` units before it runs again. In a unit with nothing allowed to run, the machine sits idle.

Write `least_time(tasks, gap)` that returns the fewest time units needed to finish every task. Tasks can run in any order.

**Example**

```python
least_time(["A", "A", "A", "B", "B", "B"], 2)  # 8   (A B _ A B _ A B)
least_time(["A", "A", "A", "B", "B", "B"], 0)  # 6
```
