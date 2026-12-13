There are `n` courses numbered `0` to `n - 1`. Each pair `[a, b]` in `rules` means "to take course `a` you must first finish course `b`".

Write `can_finish(n, rules)` that returns `True` if there is an order in which you can take **all** the courses, and `False` if the rules go round in a circle.

**Example**

```python
can_finish(2, [[1, 0]])          # True   (take 0, then 1)
can_finish(2, [[1, 0], [0, 1]])  # False  (each needs the other first)
```
