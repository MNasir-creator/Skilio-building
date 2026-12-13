def min_max(numbers):
    smallest = largest = numbers[0]
    for x in numbers[1:]:
        if x < smallest:
            smallest = x
        elif x > largest:
            largest = x
    return [smallest, largest]
