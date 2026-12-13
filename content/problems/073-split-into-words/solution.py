def can_split(text, words):
    vocab = set(words)
    longest = max((len(w) for w in vocab), default=0)
    ok = [True] + [False] * len(text)
    for end in range(1, len(text) + 1):
        for start in range(max(0, end - longest), end):
            if ok[start] and text[start:end] in vocab:
                ok[end] = True
                break
    return ok[len(text)]
