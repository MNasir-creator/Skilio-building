from math import gcd


def most_on_a_line(points):
    n = len(points)
    if n <= 2:
        return n
    best = 0
    for i in range(n):
        slopes = {}
        same = 1
        top = 0
        x1, y1 = points[i]
        for j in range(i + 1, n):
            dx = points[j][0] - x1
            dy = points[j][1] - y1
            if dx == 0 and dy == 0:
                same += 1
                continue
            g = gcd(dx, dy)
            dx, dy = dx // g, dy // g
            if dx < 0 or (dx == 0 and dy < 0):
                dx, dy = -dx, -dy
            slopes[(dx, dy)] = slopes.get((dx, dy), 0) + 1
            top = max(top, slopes[(dx, dy)])
        best = max(best, top + same)
    return best
