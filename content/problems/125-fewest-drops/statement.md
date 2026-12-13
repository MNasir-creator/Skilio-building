A building has `floors` floors. There is an unknown floor `f` (from `0` to `floors`): a phone dropped from any floor **above** `f` breaks, and a phone dropped from floor `f` or lower survives (and can be used again). You have `phones` identical phones.

Write `fewest_drops(phones, floors)` that returns the smallest number of drops that **guarantees** you find `f`, whatever it is. `phones` can be up to 100 and `floors` up to 10,000.

**Example**

```python
fewest_drops(1, 2)    # 2   (with one phone you must try floor 1, then floor 2)
fewest_drops(2, 6)    # 3
fewest_drops(3, 14)   # 4
```
