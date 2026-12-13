`prices[i]` is a stock price on day `i`. You may make **at most `k` trades**; a trade is buying one share and selling it on a later day. You can hold at most one share at a time (sell before buying again). Selling and buying on the same day is allowed.

Write `best_k_trades(k, prices)` that returns the largest total profit.

**Example**

```python
best_k_trades(2, [3, 2, 6, 5, 0, 3])  # 7   (buy 2 sell 6, buy 0 sell 3)
best_k_trades(1, [3, 2, 6, 5, 0, 3])  # 4
```
