def ways_to_total(values, target):
    values = sorted(values)
    result = []
    current = []

    def build(start, remaining):
        if remaining == 0:
            result.append(current[:])
            return
        for i in range(start, len(values)):
            v = values[i]
            if v > remaining:
                break
            current.append(v)
            build(i, remaining - v)
            current.pop()

    build(0, target)
    return result
