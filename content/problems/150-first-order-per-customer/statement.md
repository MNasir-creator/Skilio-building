`orders` is a DataFrame with the columns `customer` (text), `date` (text like `"2024-03-15"`) and `amount` (a number). Write `first_orders(orders)` that returns one row per customer with these columns, in this order:

1. `customer`
2. `first_date`: the date of their earliest order (same text format)
3. `first_amount`: the amount of that earliest order (if they ordered several times on that day, the **largest** of those amounts)
4. `orders`: how many orders the customer made in total

Sort the result by `customer`. The row index does not matter.

**Example**

| customer | date | amount |
| --- | --- | --- |
| Ana | 2024-02-10 | 30 |
| Bilal | 2024-01-05 | 12 |
| Ana | 2024-01-20 | 45 |

```python
first_orders(orders)
#   customer  first_date  first_amount  orders
# 0      Ana  2024-01-20            45       2
# 1    Bilal  2024-01-05            12       1
```
