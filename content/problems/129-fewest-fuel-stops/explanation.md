## What the problem asks

Choose as few stations as possible so the car never runs dry before the target.

## The key trick: decide stops "afterwards"

Imagine you **pass** stations without deciding yet, and remember their fuel. When you are about to run out, look back and pretend you stopped at the **biggest** station you passed. That is allowed: the station was on the way, and the tank has no limit, so adding its fuel earlier would only help.

Why the biggest? Every stop costs the same (one stop), so each stop should give as much distance as possible.

## Steps

1. `reach` = how far the car can get right now (starts at `start_fuel`).
2. Push the fuel of every station within `reach` onto a **max-heap** (Python's `heapq` is a min-heap, so store negative numbers).
3. While `reach < target`: if the heap is empty, the car is stuck → `-1`. Otherwise pop the biggest fuel, add it to `reach`, count one stop, and push the newly reachable stations.

## Walk through an example

target 100, start 10, stations (10, 60), (20, 30), (30, 30), (60, 40):

| reach | reachable new stations | take | stops |
| --- | --- | --- | --- |
| 10 | 60 | 60 | 1 → reach 70 |
| 70 | 30, 30, 40 | 40 | 2 → reach 110 ≥ 100 |

Answer **2**.

## Other approaches

A DP where `best[t]` = farthest reach with `t` stops also works in O(n²).

## Common mistakes

- Always stopping at the nearest station (greedy in the wrong way).
- Stopping at stations beyond the current reach.

## Full solution

```python
import heapq


def fewest_fuel_stops(target, start_fuel, stations):
    passed = []
    reach = start_fuel
    stops = 0
    i = 0
    while reach < target:
        while i < len(stations) and stations[i][0] <= reach:
            heapq.heappush(passed, -stations[i][1])
            i += 1
        if not passed:
            return -1
        reach += -heapq.heappop(passed)
        stops += 1
    return stops
```

## How fast is it?

- **Time:** O(n log n).
- **Extra memory:** O(n).
