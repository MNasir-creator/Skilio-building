## What the problem asks

Like the cheapest route problem, but with a limit on the **number of flights**. A cheap route with too many stops does not count.

## Why plain Dijkstra is not enough

Dijkstra keeps only the cheapest cost per city. But a slightly more expensive way to reach a city with **fewer** flights may be the only way to finish within the limit. So we must track cost **per number of flights**.

## The idea: Bellman–Ford, one round per flight

Let `cost[c]` be the cheapest price to reach city `c` using at most `t` flights. Start with `t = 0`: only `src` costs 0.

Each round allows one more flight: for every flight `a → b`, a route to `b` could be "best route to `a` with `t` flights" + this flight. Run exactly `k + 1` rounds.

**Important detail:** in each round, read from the **old** costs (`cost`) and write into a copy (`nxt`). Otherwise one round could chain several flights together and break the stop limit.

## Walk through an example

`k = 1` (at most 2 flights), from 0 to 3:

| round | costs (0, 1, 2, 3) |
| --- | --- |
| start | 0, ∞, ∞, ∞ |
| 1 flight | 0, 100, ∞, ∞ |
| 2 flights | 0, 100, 200, 700 |

Answer **700**. With `k = 2` a third round finds 2 → 3 for 200 + 200 = 400.

## Common mistakes

- Updating costs in place during a round (too many flights per round).
- Counting stops as flights: `k` stops means `k + 1` flights.

## Full solution

```python
def cheapest_with_stops(n, flights, src, dst, k):
    INF = float("inf")
    cost = [INF] * n
    cost[src] = 0
    for _ in range(k + 1):
        nxt = cost[:]
        for a, b, price in flights:
            if cost[a] + price < nxt[b]:
                nxt[b] = cost[a] + price
        cost = nxt
    return -1 if cost[dst] == INF else cost[dst]
```

## How fast is it?

- **Time:** O(k × f) for f flights.
- **Extra memory:** O(n).
