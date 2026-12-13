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
