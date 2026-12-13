A crate is a grid where each cell is:

- `0`: empty,
- `1`: fresh fruit,
- `2`: mouldy fruit.

Every minute, mould spreads from each mouldy fruit to the fresh fruit **directly up, down, left and right** of it.

Write `minutes_to_spoil(crate)` that returns how many minutes pass until no fresh fruit is left. If some fresh fruit can **never** be reached, return `-1`. If there is no fresh fruit at the start, return `0`.

**Example**

```python
minutes_to_spoil([[2, 1, 1],
                  [1, 1, 0],
                  [0, 1, 1]])   # 4
minutes_to_spoil([[2, 1, 1],
                  [0, 1, 1],
                  [1, 0, 1]])   # -1  (bottom-left fruit is cut off)
```
