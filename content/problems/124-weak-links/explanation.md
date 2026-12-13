## What the problem asks

Find the links that are the **only** connection between two parts of the network. In graph terms these are **bridges**.

## The slow way

Remove each link in turn and check whether the network is still connected: O(L × (n + L)).

## The idea: Tarjan's low-link values

Do one depth-first search (DFS) and give every computer a **visit number** (`order`) in the order the search reaches it.

For each computer also compute `low`: the smallest visit number reachable from it by going **down** the search tree and then using **one** extra link back up (not the link we arrived by).

Now look at a tree link `parent → child`:

- If `low[child] <= order[parent]`, the child's part of the tree has another way back up to the parent or above, so removing this link does not disconnect anything.
- If `low[child] > order[parent]`, the only way from the child's part to the rest is this link: it is **critical**.

The search below uses an explicit stack instead of recursion, so it also works for long chains of computers without hitting Python's recursion limit. We skip the link we arrived by using its **index**, so two separate links between the same pair of computers are handled correctly.

## Walk through an example

Links 0–1, 1–2, 2–0, 1–3. Starting at 0: order 0→0, 1→1, 2→2, then 3→3.

- 2 has a link back to 0, so `low[2] = 0`, and `low[1] = 0`: the triangle has no bridges.
- 3 has no links except 1–3, so `low[3] = 3 > order[1] = 1` → **[1, 3]** is critical.

## Common mistakes

- Skipping the parent **computer** instead of the parent **link** (breaks on double links).
- Recursion depth errors on big chains.
- Comparing with `>=` (that finds articulation points, a different question).

## Full solution

```python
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
```

## How fast is it?

- **Time:** O(n + L): one depth-first search.
- **Extra memory:** O(n + L).
