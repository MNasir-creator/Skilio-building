A network has `n` computers (`0` to `n - 1`) and two-way `links` `[a, b]`. The whole network is connected. A link is **critical** if removing it would split the network into separate parts.

Write `weak_links(n, links)` that returns every critical link as `[smaller, larger]`, with the list sorted.

**Example**

```python
weak_links(4, [[0, 1], [1, 2], [2, 0], [1, 3]])  # [[1, 3]]
```
