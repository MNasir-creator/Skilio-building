def all_subsets(items):
    items = sorted(items)
    result = []
    current = []

    def build(start):
        result.append(current[:])
        for i in range(start, len(items)):
            current.append(items[i])
            build(i + 1)
            current.pop()

    build(0)
    return result
