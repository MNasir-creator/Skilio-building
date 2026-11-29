---
title: Pandas merging and joining
summary: Combine tables with merge and concat.
chapter: Analysis
minutes: 7
quiz:
  - q: "Which `how` keeps every row from the left table, even without a match?"
    kind: single
    options: ["inner", "left", "right"]
    correct: [1]
    explain: "A left join keeps all rows from the left table; missing matches become NaN."
  - q: "Which function stacks two tables with the same columns on top of each other?"
    kind: single
    options: ["pd.merge()", "pd.concat()", "pd.stack()"]
    correct: [1]
    explain: "concat() appends rows (or columns); merge() joins on matching keys."
---
Data often lives in several tables. **merge** joins them on a shared column, like SQL joins.

```python
import pandas as pd

orders = pd.DataFrame({
    "order_id": [1, 2, 3, 4],
    "customer_id": [10, 11, 10, 12],
    "amount": [500, 300, 700, 200],
})
customers = pd.DataFrame({
    "customer_id": [10, 11, 13],
    "name": ["Ali", "Sara", "Omar"],
})
```

## Inner join (default)

Keeps only rows with a match in both tables:

```python
print(pd.merge(orders, customers, on="customer_id"))
```

```text
   order_id  customer_id  amount  name
0         1           10     500   Ali
1         3           10     700   Ali
2         2           11     300  Sara
```

Customer 12 has no name and customer 13 has no orders, so both disappear.

## Left join

Keeps every order, even without a matching customer:

```python
print(pd.merge(orders, customers, on="customer_id", how="left"))
```

Rows without a match get `NaN` in the `name` column.

| `how`     | Keeps                               |
|-----------|-------------------------------------|
| `inner`   | only matches                        |
| `left`    | all rows of the left table          |
| `right`   | all rows of the right table         |
| `outer`   | all rows of both                    |

## Stacking tables

`concat` puts tables with the same columns on top of each other:

```python
jan = pd.DataFrame({"city": ["Lahore"], "amount": [1200]})
feb = pd.DataFrame({"city": ["Lahore"], "amount": [700]})
year = pd.concat([jan, feb], ignore_index=True)
print(year)
```

You have finished the Pandas tutorial. You can now load, clean, analyse and combine real tables of data.
