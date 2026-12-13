from collections import deque


def window_maxima(numbers, k):
    window = deque()
    result = []
    for i, x in enumerate(numbers):
        while window and numbers[window[-1]] <= x:
            window.pop()
        window.append(i)
        if window[0] <= i - k:
            window.popleft()
        if i >= k - 1:
            result.append(numbers[window[0]])
    return result
