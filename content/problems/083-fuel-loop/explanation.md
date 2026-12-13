## What the problem asks

Find the station from which you can go all the way round without the tank going below zero.

## Two facts

1. If the **total** fuel is less than the **total** cost, no start can work → `-1`.
2. If the total is enough, a valid start exists. We just need to find it.

## The idea: drop starts that fail

Drive from station `start` and keep the tank level. If the tank goes **negative** after station `i`, then not only does `start` fail, but **every station between `start` and `i`** fails too: each of them would arrive at station `i` with even less fuel (they miss the positive fuel collected before them). So the next candidate is `i + 1`, with an empty tank.

One pass through the stations is enough. Because the totals are enough, the last candidate standing is the answer.

## Walk through an example

`fuel = [1, 2, 3, 4, 5]`, `cost = [3, 4, 5, 1, 2]`, gains `[-2, -2, -2, 3, 3]`

| i | gain | tank | start |
| --- | --- | --- | --- |
| 0 | -2 | -2 → reset | 1 |
| 1 | -2 | -2 → reset | 2 |
| 2 | -2 | -2 → reset | 3 |
| 3 | 3 | 3 | 3 |
| 4 | 3 | 6 | 3 |

Total gain is 0 (not negative), so the answer is **3**.

## Common mistakes

- Simulating a full loop from every station: O(n²).
- Forgetting the total check, and returning a start that cannot finish the loop.

## Full solution

```python
def start_station(fuel, cost):
    if sum(fuel) < sum(cost):
        return -1
    start = 0
    tank = 0
    for i in range(len(fuel)):
        tank += fuel[i] - cost[i]
        if tank < 0:
            start = i + 1
            tank = 0
    return start
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(1).
