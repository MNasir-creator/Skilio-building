def distance_to(text, letter):
    n = len(text)
    result = [n] * n
    last = None
    for i in range(n):
        if text[i] == letter:
            last = i
        if last is not None:
            result[i] = i - last
    last = None
    for i in range(n - 1, -1, -1):
        if text[i] == letter:
            last = i
        if last is not None:
            result[i] = min(result[i], last - i)
    return result
