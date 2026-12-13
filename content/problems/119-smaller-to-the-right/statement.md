Write `smaller_after(numbers)` that returns a list where item `i` is how many numbers **to the right** of `numbers[i]` are **strictly smaller** than it.

Lists can have 15,000 numbers, so checking every pair is too slow.

**Example**

```python
smaller_after([5, 2, 6, 1])  # [2, 1, 1, 0]
smaller_after([-1, -1])      # [0, 0]
```
