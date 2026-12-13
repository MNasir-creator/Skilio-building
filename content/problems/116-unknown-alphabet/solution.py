import heapq


def alphabet_order(words):
    letters = sorted({ch for w in words for ch in w})
    after = {ch: set() for ch in letters}
    needs = {ch: 0 for ch in letters}
    for a, b in zip(words, words[1:]):
        for x, y in zip(a, b):
            if x != y:
                if y not in after[x]:
                    after[x].add(y)
                    needs[y] += 1
                break
        else:
            if len(a) > len(b):
                return ""
    ready = [ch for ch in letters if needs[ch] == 0]
    heapq.heapify(ready)
    order = []
    while ready:
        ch = heapq.heappop(ready)
        order.append(ch)
        for nxt in after[ch]:
            needs[nxt] -= 1
            if needs[nxt] == 0:
                heapq.heappush(ready, nxt)
    return "".join(order) if len(order) == len(letters) else ""
