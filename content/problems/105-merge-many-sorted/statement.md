Write `merge_many(lists)` that merges `k` lists, each sorted from smallest to largest, into **one** sorted list.

There can be hundreds of lists, so merging them one after another (or sorting everything) is not the intended way: use a heap.

**Example**

```python
merge_many([[1, 4, 5], [1, 3, 4], [2, 6]])
# [1, 1, 2, 3, 4, 4, 5, 6]
```
