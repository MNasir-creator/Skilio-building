## What the problem asks

Choose coins (repeats allowed) that sum to `amount` using as few coins as possible.

## Why "always take the biggest coin" fails

With coins `[1, 3, 4]` and amount 6, greedy takes 4 + 1 + 1 (3 coins), but 3 + 3 uses only 2. So we need to consider all options, cleverly.

## The idea: dynamic programming

Let `best[a]` be the fewest coins that make amount `a`. Then:

- `best[0] = 0` (no coins needed for 0).
- For any amount `a`, the **last** coin used is some coin `c`. Before it, we needed `a − c`, made in the best way. So

> `best[a] = 1 + min(best[a − c])` over all coins `c <= a`.

Fill `best[1]`, `best[2]`, ... up to `amount`. Each value only uses smaller amounts that are already computed.

We use `amount + 1` as "impossible", because no answer can need more than `amount` coins (that would be all 1-coins).

## Walk through an example

coins `[1, 2, 5]`:

| a | options | best[a] |
| --- | --- | --- |
| 1 | best[0] + 1 | 1 |
| 2 | best[1]+1, best[0]+1 | 1 |
| 3 | best[2]+1, best[1]+1 | 2 |
| 4 | best[3]+1, best[2]+1 | 2 |
| 5 | best[4]+1, best[3]+1, best[0]+1 | 1 |
| ... | | |
| 11 | best[10]+1, best[9]+1, best[6]+1 | 3 |

## Common mistakes

- The greedy approach (biggest coin first).
- Plain recursion without remembering results: it repeats the same sub-amounts exponentially many times.
- Returning the "impossible" marker instead of `-1`.

## Full solution

```python
def fewest_coins(coins, amount):
    INF = amount + 1
    best = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and best[a - c] + 1 < best[a]:
                best[a] = best[a - c] + 1
    return best[amount] if best[amount] != INF else -1
```

## How fast is it?

- **Time:** O(amount × number of coins).
- **Extra memory:** O(amount).
