def weak_links(n, links):
    adj = [[] for _ in range(n)]
    for i, (a, b) in enumerate(links):
        adj[a].append((b, i))
        adj[b].append((a, i))
    order = [-1] * n
    low = [0] * n
    result = []
    counter = 0
    for root in range(n):
        if order[root] != -1:
            continue
        order[root] = low[root] = counter
        counter += 1
        stack = [(root, -1, iter(adj[root]))]
        while stack:
            node, via, edges = stack[-1]
            moved = False
            for nxt, eid in edges:
                if eid == via:
                    continue
                if order[nxt] == -1:
                    order[nxt] = low[nxt] = counter
                    counter += 1
                    stack.append((nxt, eid, iter(adj[nxt])))
                    moved = True
                    break
                low[node] = min(low[node], order[nxt])
            if moved:
                continue
            stack.pop()
            if stack:
                parent = stack[-1][0]
                low[parent] = min(low[parent], low[node])
                if low[node] > order[parent]:
                    result.append(sorted([parent, node]))
    return sorted(result)
