def all_orders(items):
    items = sorted(items)
    result = []
    used = [False] * len(items)
    current = []

    def build():
        if len(current) == len(items):
            result.append(current[:])
            return
        for i, x in enumerate(items):
            if not used[i]:
                used[i] = True
                current.append(x)
                build()
                current.pop()
                used[i] = False

    build()
    return result
