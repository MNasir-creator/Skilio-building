def smaller_after(numbers):
    ranks = {v: i + 1 for i, v in enumerate(sorted(set(numbers)))}
    size = len(ranks)
    tree = [0] * (size + 1)
    result = []
    for x in reversed(numbers):
        r = ranks[x] - 1
        count = 0
        while r > 0:
            count += tree[r]
            r -= r & -r
        result.append(count)
        r = ranks[x]
        while r <= size:
            tree[r] += 1
            r += r & -r
    return result[::-1]
