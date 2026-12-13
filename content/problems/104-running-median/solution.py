import heapq


def running_medians(stream):
    low = []
    high = []
    result = []
    for x in stream:
        if low and x > -low[0]:
            heapq.heappush(high, x)
        else:
            heapq.heappush(low, -x)
        if len(low) > len(high) + 1:
            heapq.heappush(high, -heapq.heappop(low))
        elif len(high) > len(low):
            heapq.heappush(low, -heapq.heappop(high))
        if len(low) > len(high):
            result.append(float(-low[0]))
        else:
            result.append((-low[0] + high[0]) / 2)
    return result
