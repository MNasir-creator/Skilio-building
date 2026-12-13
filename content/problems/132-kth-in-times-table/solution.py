def kth_in_table(m, n, k):
    if m > n:
        m, n = n, m
    low, high = 1, m * n
    while low < high:
        mid = (low + high) // 2
        count = 0
        for row in range(1, m + 1):
            count += min(mid // row, n)
        if count >= k:
            high = mid
        else:
            low = mid + 1
    return low
