def longest_streak(results):
    best = current = 0
    for r in results:
        if r == 1:
            current += 1
            best = max(best, current)
        else:
            current = 0
    return best
