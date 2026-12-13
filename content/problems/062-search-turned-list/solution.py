def search_turned(numbers, target):
    low, high = 0, len(numbers) - 1
    while low <= high:
        mid = (low + high) // 2
        if numbers[mid] == target:
            return mid
        if numbers[low] <= numbers[mid]:
            if numbers[low] <= target < numbers[mid]:
                high = mid - 1
            else:
                low = mid + 1
        else:
            if numbers[mid] < target <= numbers[high]:
                low = mid + 1
            else:
                high = mid - 1
    return -1
