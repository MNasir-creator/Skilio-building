def running_total(numbers):
    totals = []
    total = 0
    for x in numbers:
        total += x
        totals.append(total)
    return totals
