Start with a positive whole number. Replace it by the **sum of the squares of its digits**, and repeat. If you eventually reach `1`, the number is *happy*. If you get stuck in a loop that never reaches 1, it is not.

Write `is_happy(n)` that returns `True` or `False`.

**Example**

```python
is_happy(19)  # True   (1+81=82, 64+4=68, 36+64=100, 1+0+0=1)
is_happy(2)   # False
```
