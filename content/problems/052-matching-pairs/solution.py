def matching_pairs(items):
    seen = {}
    pairs = 0
    for x in items:
        pairs += seen.get(x, 0)
        seen[x] = seen.get(x, 0) + 1
    return pairs
