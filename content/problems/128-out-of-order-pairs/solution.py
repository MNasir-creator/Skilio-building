def count_out_of_order(numbers):
    def sort_count(items):
        if len(items) <= 1:
            return items, 0
        mid = len(items) // 2
        left, a = sort_count(items[:mid])
        right, b = sort_count(items[mid:])
        merged = []
        count = a + b
        i = j = 0
        while i < len(left) and j < len(right):
            if right[j] < left[i]:
                merged.append(right[j])
                count += len(left) - i
                j += 1
            else:
                merged.append(left[i])
                i += 1
        merged += left[i:]
        merged += right[j:]
        return merged, count

    return sort_count(list(numbers))[1]
