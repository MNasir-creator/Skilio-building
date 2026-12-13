def least_time(tasks, gap):
    counts = {}
    for t in tasks:
        counts[t] = counts.get(t, 0) + 1
    if not counts:
        return 0
    top = max(counts.values())
    with_top = sum(1 for c in counts.values() if c == top)
    frame = (top - 1) * (gap + 1) + with_top
    return max(len(tasks), frame)
