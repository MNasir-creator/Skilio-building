import heapq


def fewest_fuel_stops(target, start_fuel, stations):
    passed = []
    reach = start_fuel
    stops = 0
    i = 0
    while reach < target:
        while i < len(stations) and stations[i][0] <= reach:
            heapq.heappush(passed, -stations[i][1])
            i += 1
        if not passed:
            return -1
        reach += -heapq.heappop(passed)
        stops += 1
    return stops
