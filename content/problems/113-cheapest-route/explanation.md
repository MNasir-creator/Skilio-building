## What the problem asks

Find the cheapest path from place 0 to the last place, where each road has a cost and roads only go one way.

## Why not breadth-first search?

BFS finds the path with the fewest **roads**, not the lowest **cost**: three cheap roads can beat one expensive road.

## The idea: Dijkstra's algorithm

Always expand the place with the **smallest known total cost** next. Because all costs are positive, the first time we take a place off the queue, its cost is final: any other route would go through places that are already at least as expensive.

1. `best[place]` = cheapest cost found so far (start: `best[0] = 0`).
2. A min-heap holds `(cost so far, place)`.
3. Pop the cheapest entry. If it is out of date (we already found something cheaper), skip it.
4. If it is the destination, return its cost.
5. For every road out of it, if going through here is cheaper than what we know for the next place, update `best` and push it.

## Walk through an example

Roads: 0→1 (4), 0→2 (1), 2→1 (2), 1→3 (1), 2→3 (5)

| pop | best after |
| --- | --- |
| (0, place 0) | 1: 4, 2: 1 |
| (1, place 2) | 1: 3 (via 2), 3: 6 |
| (3, place 1) | 3: 4 (via 1) |
| (4, place 1) old entry | skipped |
| (4, place 3) | destination → **4** |

## Common mistakes

- Using a plain list and searching it for the minimum each time: O(n²).
- Not skipping out-of-date heap entries (still correct, just slower).
- Dijkstra does **not** work with negative costs (Bellman–Ford does, more slowly).

## Full solution

```python
import heapq


def cheapest_route(n, roads):
    out = [[] for _ in range(n)]
    for a, b, cost in roads:
        out[a].append((b, cost))
    best = [None] * n
    best[0] = 0
    heap = [(0, 0)]
    while heap:
        d, place = heapq.heappop(heap)
        if d > best[place]:
            continue
        if place == n - 1:
            return d
        for nxt, cost in out[place]:
            nd = d + cost
            if best[nxt] is None or nd < best[nxt]:
                best[nxt] = nd
                heapq.heappush(heap, (nd, nxt))
    return -1
```

## How fast is it?

- **Time:** O((n + r) log r) for n places and r roads.
- **Extra memory:** O(n + r).
