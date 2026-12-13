def best_k_trades(k, prices):
    if not prices or k == 0:
        return 0
    if 2 * k >= len(prices):
        return sum(max(0, b - a) for a, b in zip(prices, prices[1:]))
    hold = [float("-inf")] * (k + 1)
    free = [0] * (k + 1)
    for p in prices:
        for t in range(1, k + 1):
            hold[t] = max(hold[t], free[t - 1] - p)
            free[t] = max(free[t], hold[t] + p)
    return free[k]
