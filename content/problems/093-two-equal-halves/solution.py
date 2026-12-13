def can_halve(numbers):
    total = sum(numbers)
    if total % 2:
        return False
    target = total // 2
    reachable = 1
    for x in numbers:
        reachable |= reachable << x
    return bool(reachable >> target & 1)
