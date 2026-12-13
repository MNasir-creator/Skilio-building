`customers` has the columns `id` (a whole number) and `name` (text). `orders` has the columns `order_id` and `customer_id`. Write `never_ordered(customers, orders)` that returns a DataFrame with the columns `id` and `name` of every customer who has **no** order, sorted by `id`.

`orders` may mention customer ids that are not in `customers`; ignore those. The row index does not matter.

**Example**

`customers`:

| id | name |
| --- | --- |
| 1 | Ana |
| 2 | Bilal |
| 3 | Chen |

`orders`:

| order_id | customer_id |
| --- | --- |
| 10 | 3 |
| 11 | 1 |
| 12 | 3 |

```python
never_ordered(customers, orders)
#    id   name
# 0   2  Bilal
```
