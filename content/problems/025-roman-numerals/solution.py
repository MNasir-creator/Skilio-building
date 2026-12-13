def roman_to_int(roman):
    value = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}
    total = 0
    for i, ch in enumerate(roman):
        v = value[ch]
        if i + 1 < len(roman) and v < value[roman[i + 1]]:
            total -= v
        else:
            total += v
    return total
