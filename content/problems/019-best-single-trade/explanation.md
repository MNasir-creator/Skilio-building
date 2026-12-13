## What the problem asks

Pick a buy day and a later sell day so that `sell price − buy price` is as large as possible. You must buy before you sell.

## The slow way

Try every pair of days (buy day `i`, sell day `j > i`). That is O(n²): fine for 10 days, too slow for 100,000.

## The idea: remember the cheapest price so far

Imagine selling **today**. The best buy day is simply the cheapest day **before** today. So as we walk through the days, we keep:

- `cheapest`: the lowest price seen so far,
- `best`: the best profit found so far.

For each price:

1. If it is a new lowest price, remember it as `cheapest` (selling today would not beat buying today).
2. Otherwise, check the profit `price − cheapest` and keep it if it beats `best`.

## Walk through an example

`[7, 1, 5, 3, 6, 4]`

| price | cheapest | profit today | best |
| --- | --- | --- | --- |
| 7 | 7 | – | 0 |
| 1 | 1 | – | 0 |
| 5 | 1 | 4 | 4 |
| 3 | 1 | 2 | 4 |
| 6 | 1 | 5 | 5 |
| 4 | 1 | 3 | 5 |

Answer: **5**.

## Common mistakes

- Using `max(prices) − min(prices)`: the max may come **before** the min (`[7, 1]` would give 6, but you cannot sell before buying).
- Returning a negative number when prices only fall; the answer is then 0.

## Full solution

```python
def best_trade(prices):
    best = 0
    cheapest = None
    for price in prices:
        if cheapest is None or price < cheapest:
            cheapest = price
        elif price - cheapest > best:
            best = price - cheapest
    return best
```

## How fast is it?

- **Time:** O(n): one pass.
- **Extra memory:** O(1).
