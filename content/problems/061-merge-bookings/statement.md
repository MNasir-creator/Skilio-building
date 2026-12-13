Each booking is `[start, end]` with `start <= end`. Write `merge_bookings(bookings)` that merges every group of bookings that **overlap or touch** (`[1, 3]` and `[3, 5]` touch) and returns the merged ranges sorted by start.

**Example**

```python
merge_bookings([[1, 3], [8, 10], [2, 6], [15, 18]])
# [[1, 6], [8, 10], [15, 18]]

merge_bookings([[1, 4], [4, 5]])
# [[1, 5]]
```
