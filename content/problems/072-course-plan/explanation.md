## What the problem asks

The courses and rules form a **directed graph**: an arrow from `b` to `a` means "b comes before a". You can take all courses exactly when this graph has **no cycle** (no circle of courses that all wait for each other).

## The idea: take what is ready (Kahn's algorithm)

1. For each course, count how many courses it still **needs** (`needs[course]`), and list which courses it **unlocks**.
2. Every course with `needs == 0` is ready: put it in a queue.
3. Take a ready course. Each course it unlocks now needs one less. If that drops to 0, it becomes ready too.
4. If we manage to take all `n` courses, there was no cycle. If we get stuck with courses left, those courses are in (or behind) a cycle.

The order in which courses are taken is a valid schedule, called a **topological order**.

## Walk through an example

`n = 4`, rules `[[1, 0], [2, 0], [3, 1], [3, 2]]`

- needs: 0→0, 1→1, 2→1, 3→2. Ready: [0].
- Take 0 → 1 and 2 drop to 0 → ready [1, 2].
- Take 1 → 3 drops to 1. Take 2 → 3 drops to 0 → ready [3].
- Take 3. Taken 4 of 4 → **True**.

With `[[1, 0], [0, 1]]`: both courses need 1, nothing is ever ready → taken 0 of 2 → **False**.

## Another way

Depth-first search with three colours (not visited, in progress, done). Meeting an "in progress" course again means a cycle.

## Common mistakes

- Reversing the arrow direction (it still works for cycle detection, but the schedule would be backwards).
- Forgetting courses that appear in no rule (they are ready from the start).

## Full solution

```python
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
```

## How fast is it?

- **Time:** O(n + r) for n courses and r rules.
- **Extra memory:** O(n + r).
