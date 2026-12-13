from collections import deque


def can_finish(n, rules):
    needs = [0] * n
    unlocks = [[] for _ in range(n)]
    for course, before in rules:
        needs[course] += 1
        unlocks[before].append(course)
    ready = deque(i for i in range(n) if needs[i] == 0)
    taken = 0
    while ready:
        c = ready.popleft()
        taken += 1
        for nxt in unlocks[c]:
            needs[nxt] -= 1
            if needs[nxt] == 0:
                ready.append(nxt)
    return taken == n
