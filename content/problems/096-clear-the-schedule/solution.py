def fewest_removals(events):
    kept = 0
    last_end = None
    for start, end in sorted(events, key=lambda e: e[1]):
        if last_end is None or start >= last_end:
            kept += 1
            last_end = end
    return len(events) - kept
