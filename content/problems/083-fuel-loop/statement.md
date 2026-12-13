Stations stand on a circular road. At station `i` you can fill up `fuel[i]` litres, and driving from station `i` to station `i + 1` uses `cost[i]` litres (the last station leads back to station 0). Your tank starts empty but has no size limit.

Write `start_station(fuel, cost)` that returns the index of the station where you can start and drive **one full loop**, or `-1` if no station works. When a loop is possible, the starting station is always unique.

**Example**

```python
start_station([1, 2, 3, 4, 5], [3, 4, 5, 1, 2])  # 3
start_station([2, 3, 4], [3, 4, 3])              # -1
```
