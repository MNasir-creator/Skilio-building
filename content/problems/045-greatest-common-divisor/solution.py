def gcd_of_list(numbers):
    def gcd(a, b):
        while b:
            a, b = b, a % b
        return a
    result = numbers[0]
    for x in numbers[1:]:
        result = gcd(result, x)
    return result
