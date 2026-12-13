def count_hidden(text, word):
    ways = [1] + [0] * len(word)
    for ch in text:
        for j in range(len(word), 0, -1):
            if word[j - 1] == ch:
                ways[j] += ways[j - 1]
    return ways[len(word)]
