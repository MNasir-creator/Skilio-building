def fewest_drops(phones, floors):
    covered = [0] * (phones + 1)
    drops = 0
    while covered[phones] < floors:
        drops += 1
        for p in range(phones, 0, -1):
            covered[p] = covered[p] + covered[p - 1] + 1
    return drops
