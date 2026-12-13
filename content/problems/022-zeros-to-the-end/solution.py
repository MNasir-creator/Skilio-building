def zeros_to_end(numbers):
    write = 0
    for x in numbers:
        if x != 0:
            numbers[write] = x
            write += 1
    for i in range(write, len(numbers)):
        numbers[i] = 0
    return numbers
