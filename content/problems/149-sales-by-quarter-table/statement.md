`sales` is a DataFrame with the columns `region` (text), `quarter` (one of `"Q1"`, `"Q2"`, `"Q3"`, `"Q4"`) and `amount` (a whole number). A region and quarter can appear in many rows.

Write `quarter_table(sales)` that returns a **wide** table:

- one row per region, sorted alphabetically;
- the first column is `region`, followed by **one column per quarter that appears in the data**, in order `Q1` to `Q4`;
- each cell is the **total** amount for that region and quarter, or `0` if there were no sales.

The row index does not matter.

**Example**

| region | quarter | amount |
| --- | --- | --- |
| North | Q1 | 100 |
| South | Q2 | 50 |
| North | Q1 | 20 |
| North | Q3 | 70 |

```python
quarter_table(sales)
#   region   Q1  Q2  Q3
# 0  North  120   0  70
# 1  South    0  50   0
```
