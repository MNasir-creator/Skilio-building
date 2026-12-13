def decode_ways(digits):
    if not digits:
        return 0
    prev2, prev1 = 1, 1
    for i in range(1, len(digits) + 1):
        current = 0
        if digits[i - 1] != "0":
            current += prev1
        if i >= 2 and digits[i - 2] != "0" and 10 <= int(digits[i - 2:i]) <= 26:
            current += prev2
        prev2, prev1 = prev1, current
    return prev1
