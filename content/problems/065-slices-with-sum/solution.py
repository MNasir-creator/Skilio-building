def count_slices(numbers, k):
    seen = {0: 1}
    total = 0
    count = 0
    for x in numbers:
        total += x
        count += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return count
