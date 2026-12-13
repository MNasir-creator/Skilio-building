`products` is a DataFrame with the columns `product` and `category` (both text). Write `count_per_category(products)` that returns a DataFrame with the columns `category` and `count`: how many products each category has.

Sort by `count` from high to low; for equal counts, by `category` alphabetically. The row index does not matter.

**Example**

| product | category |
| --- | --- |
| apple | fruit |
| carrot | veg |
| pear | fruit |
| milk | dairy |

```python
count_per_category(products)
#   category  count
# 0    fruit      2
# 1    dairy      1
# 2      veg      1
```
