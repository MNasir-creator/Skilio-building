`staff` is a DataFrame with the columns `name` (text) and `salary` (a whole number). Write `top_paid(staff, n)` that returns a DataFrame with the `n` highest-paid people, highest salary first. If two people earn the same, sort them by `name` alphabetically.

The result has the columns `name` and `salary`, in that order. If there are fewer than `n` rows, return them all. The row index does not matter.

**Example**

| name | salary |
| --- | --- |
| Ana | 5000 |
| Bilal | 7000 |
| Chen | 5000 |
| Dana | 4000 |

```python
top_paid(staff, 3)
#     name  salary
# 0  Bilal    7000
# 1    Ana    5000
# 2   Chen    5000
```
