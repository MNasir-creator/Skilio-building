def smallest_window(text, word):
    if not word:
        return ""
    need = {}
    for ch in word:
        need[ch] = need.get(ch, 0) + 1
    missing = len(word)
    left = 0
    best_start, best_len = 0, None
    for right, ch in enumerate(text):
        if need.get(ch, 0) > 0:
            missing -= 1
        need[ch] = need.get(ch, 0) - 1
        if missing == 0:
            while need[text[left]] < 0:
                need[text[left]] += 1
                left += 1
            if best_len is None or right - left + 1 < best_len:
                best_start, best_len = left, right - left + 1
            need[text[left]] += 1
            missing += 1
            left += 1
    return "" if best_len is None else text[best_start:best_start + best_len]
