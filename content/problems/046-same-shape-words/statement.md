Two strings have the **same shape** if you can replace each character of the first by another character (the same replacement every time it appears) to get the second, and **no two different characters** are replaced by the same one.

Write `same_shape(a, b)` that returns `True` or `False`.

**Example**

```python
same_shape("egg", "add")      # True   (e→a, g→d)
same_shape("foo", "bar")      # False  (o would need to be both a and r)
same_shape("badc", "baba")    # False  (b→b and d→b clash)
```
