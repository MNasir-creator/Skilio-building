def smallest_busiest_day(hours, days):
    def days_needed(limit):
        count, current = 1, 0
        for h in hours:
            if current + h > limit:
                count += 1
                current = 0
            current += h
        return count

    low, high = max(hours), sum(hours)
    while low < high:
        mid = (low + high) // 2
        if days_needed(mid) <= days:
            high = mid
        else:
            low = mid + 1
    return low
