## What the problem asks

Pick cables so that every town can reach every other town, paying as little as possible. The answer is a **minimum spanning tree**: it connects `n` towns with exactly `n − 1` cables and no loops.

## The idea: Kruskal's algorithm

1. Sort all cables from **cheapest** to most expensive.
2. Go through them. Take a cable only if it connects two towns that are **not yet connected** (otherwise it would create a loop, which is a waste of money).
3. Stop when `n − 1` cables are taken. If we run out before that, the towns cannot all be connected → `-1`.

Taking the cheapest safe cable every time is always optimal (this is the "cut property" of spanning trees).

## Checking "already connected?" quickly: union–find

Keep, for every town, a `parent` pointer. Following parents leads to a **root** that represents the town's group.

- `find(x)`: follow parents to the root. On the way, point nodes closer to the root ("path compression"), so later searches are fast.
- To join two groups, point one root at the other.

Two towns are connected exactly when they have the same root.

## Walk through an example

Cables by cost: (0,1,1), (2,3,2), (0,2,3), (1,2,4)

| cable | groups before | take? | total |
| --- | --- | --- | --- |
| 0–1 (1) | {0},{1},{2},{3} | yes | 1 |
| 2–3 (2) | {0,1},{2},{3} | yes | 3 |
| 0–2 (3) | {0,1},{2,3} | yes | 6 |
| 1–2 (4) | {0,1,2,3} | no (loop) | 6 |

## Common mistakes

- Checking connectivity with a full search for every cable: correct, but slow.
- Forgetting the "not everything connected" case.
- Prim's algorithm (grow one tree with a heap) is an equally good answer.

## Full solution

```python
def cheapest_network(n, cables):
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    total = 0
    used = 0
    for a, b, cost in sorted(cables, key=lambda c: c[2]):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            total += cost
            used += 1
    return total if used == n - 1 else -1
```

## How fast is it?

- **Time:** O(c log c) for c cables (sorting dominates).
- **Extra memory:** O(n).
