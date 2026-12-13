## What the problem asks

Think of each word as a point, with a line between two words that differ in exactly one letter. We want the **shortest path** from `start` to `goal`.

## The idea: breadth-first search

BFS explores words in order of distance: first all words 1 step away, then 2 steps, and so on. So the first time we reach `goal`, we have found the shortest chain.

1. Put the words in a **set** for fast lookups. If `goal` is not in it, answer 0.
2. Start the queue with `(start, 1)` (a chain of one word).
3. Take a word from the front. For every position and every letter `a`–`z`, build the neighbour word. If it is in the set and not seen yet, mark it seen and add it with length + 1.
4. Return the length when `goal` is taken from the queue.

## Finding neighbours quickly

Comparing a word with every other word costs O(N × L) per word. Trying all 26 letters at all `L` positions costs only 26 × L lookups, which is much faster when the word list is long.

## Walk through an example

`hit → cog` with `[hot, dot, dog, lot, log, cog]`:

| distance | words |
| --- | --- |
| 1 | hit |
| 2 | hot |
| 3 | dot, lot |
| 4 | dog, log |
| 5 | **cog** |

## Common mistakes

- Using depth-first search: it finds *a* chain, not the shortest one.
- Marking words as seen when they are taken out of the queue instead of when they are added (the same word gets queued many times).
- Counting steps (4) instead of words (5).

## Full solution

```python
from collections import deque


def word_steps(start, goal, words):
    vocab = set(words)
    if goal not in vocab:
        return 0
    queue = deque([(start, 1)])
    seen = {start}
    letters = "abcdefghijklmnopqrstuvwxyz"
    while queue:
        word, length = queue.popleft()
        if word == goal:
            return length
        for i in range(len(word)):
            for ch in letters:
                nxt = word[:i] + ch + word[i + 1:]
                if nxt in vocab and nxt not in seen:
                    seen.add(nxt)
                    queue.append((nxt, length + 1))
    return 0
```

## How fast is it?

- **Time:** O(N × L × 26) for N words of length L.
- **Extra memory:** O(N) for the queue and the seen set.
