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
