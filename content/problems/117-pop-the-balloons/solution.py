def most_points(values):
    nums = [1] + values + [1]
    n = len(nums)
    best = [[0] * n for _ in range(n)]
    for width in range(2, n):
        for left in range(0, n - width):
            right = left + width
            top = 0
            for last in range(left + 1, right):
                score = best[left][last] + nums[left] * nums[last] * nums[right] + best[last][right]
                if score > top:
                    top = score
            best[left][right] = top
    return best[0][n - 1]
