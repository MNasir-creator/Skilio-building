from bisect import bisect_left


def most_nested(boxes):
    ordered = sorted(boxes, key=lambda b: (b[0], -b[1]))
    tails = []
    for _, h in ordered:
        i = bisect_left(tails, h)
        if i == len(tails):
            tails.append(h)
        else:
            tails[i] = h
    return len(tails)
