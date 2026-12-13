Balloons stand in a row with numbers `values[i]`. When you pop balloon `i`, you score `left × values[i] × right`, where `left` and `right` are the numbers of the balloons **currently** next to it (use `1` if there is no balloon on that side). After popping, its neighbours become next to each other.

Write `most_points(values)` that returns the largest total score you can get by popping every balloon in the best order. There are at most 200 balloons.

**Example**

```python
most_points([3, 1, 5, 8])  # 167
# pop 1: 3*1*5 = 15, pop 5: 3*5*8 = 120, pop 3: 1*3*8 = 24, pop 8: 1*8*1 = 8
```
