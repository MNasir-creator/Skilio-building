def pair_for_target(numbers, target):
    position = {}
    for j, x in enumerate(numbers):
        need = target - x
        if need in position:
            return [position[need], j]
        position[x] = j
    return []
