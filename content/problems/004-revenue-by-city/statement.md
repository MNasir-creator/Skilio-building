You get a Pandas DataFrame `sales` with the columns `city`, `price` and `quantity`.

Write a function `revenue_by_city(sales)` that returns a **Series** of total revenue per city:

- Revenue for a row is `price * quantity`.
- The Series index is the city name; the values are the totals.
- Sort from the highest revenue to the lowest. If two cities tie, sort them by name (A to Z).

**Example**

| city | price | quantity |
| --- | --- | --- |
| Pune | 10 | 3 |
| Delhi | 5 | 2 |
| Pune | 2 | 5 |

```python
revenue_by_city(sales)
# Pune     40
# Delhi    10
```
