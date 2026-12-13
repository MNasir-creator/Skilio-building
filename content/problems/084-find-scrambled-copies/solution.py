def scrambled_starts(text, word):
    k = len(word)
    if k == 0 or k > len(text):
        return []
    need = {}
    for ch in word:
        need[ch] = need.get(ch, 0) + 1
    window = {}
    result = []
    for i, ch in enumerate(text):
        window[ch] = window.get(ch, 0) + 1
        if i >= k:
            old = text[i - k]
            window[old] -= 1
            if window[old] == 0:
                del window[old]
        if window == need:
            result.append(i - k + 1)
    return result
