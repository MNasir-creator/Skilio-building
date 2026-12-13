Write `window_maxima(numbers, k)` that slides a window of size `k` from the start of `numbers` to the end, one step at a time, and returns the **largest value** inside the window at each position.

`1 <= k <= len(numbers)`. Lists can have 100,000 numbers, so O(n × k) is too slow.

**Example**

```python
window_maxima([1, 3, -1, -3, 5, 3, 6, 7], 3)
# [3, 3, 5, 5, 6, 7]
```
