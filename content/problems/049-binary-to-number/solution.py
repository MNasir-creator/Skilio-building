def binary_to_int(bits):
    value = 0
    for b in bits:
        value = value * 2 + (1 if b == "1" else 0)
    return value
