def sorted_squares(numbers):
    n = len(numbers)
    result = [0] * n
    left, right = 0, n - 1
    for pos in range(n - 1, -1, -1):
        if abs(numbers[left]) > abs(numbers[right]):
            result[pos] = numbers[left] ** 2
            left += 1
        else:
            result[pos] = numbers[right] ** 2
            right -= 1
    return result
