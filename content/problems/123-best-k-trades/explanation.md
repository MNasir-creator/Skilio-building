## What the problem asks

Pick up to `k` non-overlapping buy-then-sell pairs to maximise profit.

## The idea: two states per trade number

For each `t` from 1 to `k`, track two best balances after the days seen so far:

- `hold[t]`: best money if we currently **hold** a share bought in trade `t`,
- `free[t]`: best money if we have **finished** `t` trades and hold nothing.

For each new price `p`:

- **buy** (start trade `t`): from `free[t − 1]`, pay `p` → `hold[t] = max(hold[t], free[t − 1] − p)`,
- **sell** (finish trade `t`): from `hold[t]`, receive `p` → `free[t] = max(free[t], hold[t] + p)`.

The answer is `free[k]` (doing fewer trades is allowed, because `free` values can only stay the same or grow as `t` increases).

## A shortcut for big k

With `n` days you can never make more than `n / 2` useful trades. If `k` is at least that, the limit does not matter: just collect **every** price rise from one day to the next.

## Walk through an example

`k = 2`, `[3, 2, 6, 5, 0, 3]`: the best is buy 2 → sell 6 (+4), then buy 0 → sell 3 (+3) = **7**. With `k = 1`, only the single best trade (+4) is possible.

## Common mistakes

- Taking the `k` biggest single rises: they may overlap or be better combined into one longer trade.
- Forgetting the large-k shortcut, which makes the table needlessly big.

## Full solution

```python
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
```

## How fast is it?

- **Time:** O(n × k), or O(n) when k ≥ n / 2.
- **Extra memory:** O(k).
