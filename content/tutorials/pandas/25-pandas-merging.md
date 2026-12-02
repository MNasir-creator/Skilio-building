---
title: Merging and joining tables
summary: Combine tables on matching keys with merge - inner, left, right and outer joins, different key names, many-to-one checks and the indicator column.
chapter: Analysis
minutes: 13
quiz:
  - q: "Which join keeps every row of the left table, even without a match?"
    kind: single
    options: ["inner", "left", "right", "cross"]
    correct: [1]
    explain: "A left join keeps all left rows; unmatched right-side columns become NaN."
  - q: "What does an inner join keep?"
    kind: single
    options: ["All rows from both tables", "Only rows whose key appears in both tables", "Only the left table"]
    correct: [1]
    explain: "inner is the default: only matching keys survive."
  - q: "The key is called customer_id on the left and id on the right. What do you pass?"
    kind: single
    options: ["on=\"id\"", "left_on=\"customer_id\", right_on=\"id\"", "key=[\"customer_id\", \"id\"]"]
    correct: [1]
    explain: "left_on and right_on name the key in each table."
  - q: "What does `validate=\"many_to_one\"` check?"
    kind: single
    options: ["That both tables have many rows", "That each key appears only once in the right table", "That the merge is fast"]
    correct: [1]
    explain: "It raises an error if the lookup table has duplicate keys, which would multiply rows."
  - q: "What does `indicator=True` add?"
    kind: single
    options: ["A row number", "A _merge column saying left_only, right_only or both", "Totals"]
    correct: [1]
    explain: "It shows where each row came from, perfect for finding unmatched records."
---
Real data is spread across several tables: orders in one, customers in another, products in a third. To answer "how much did customers in Lahore spend on books?", you need to **combine** them using the keys they share, such as a customer ID. In databases this is called a **join**; in Pandas it is `merge`. Merging is one of the most powerful steps in analysis and also one of the easiest to get subtly wrong, so this page covers both how to merge and how to check that a merge did what you intended.

The examples use three small tables:

```python
import pandas as pd

orders = pd.DataFrame({
    "order_id": [1, 2, 3, 4, 5],
    "customer_id": [10, 11, 10, 12, 99],
    "product": ["pen", "book", "bag", "pen", "book"],
    "total": [15.0, 36.0, 25.0, 12.0, 24.0],
})
customers = pd.DataFrame({
    "customer_id": [10, 11, 12, 13],
    "name": ["Amina", "Bilal", "Chen", "Dara"],
    "city": ["Lahore", "Karachi", "Lahore", "Multan"],
})
print(orders)
print(customers)
```

```text
   order_id  customer_id product  total
0         1           10     pen   15.0
1         2           11    book   36.0
2         3           10     bag   25.0
3         4           12     pen   12.0
4         5           99    book   24.0
   customer_id   name     city
0           10  Amina   Lahore
1           11  Bilal  Karachi
2           12   Chen   Lahore
3           13   Dara   Multan
```

Notice two "problems" that real data always has: order 5 belongs to customer 99, who is not in the customer table, and customer 13 (Dara) has no orders.

## An inner join (the default)

`merge` matches rows where the key columns are equal:

```python
import pandas as pd

orders = pd.DataFrame({
    "order_id": [1, 2, 3, 4, 5],
    "customer_id": [10, 11, 10, 12, 99],
    "total": [15.0, 36.0, 25.0, 12.0, 24.0],
})
customers = pd.DataFrame({
    "customer_id": [10, 11, 12, 13],
    "name": ["Amina", "Bilal", "Chen", "Dara"],
    "city": ["Lahore", "Karachi", "Lahore", "Multan"],
})
merged = orders.merge(customers, on="customer_id")
print(merged)
```

```text
   order_id  customer_id  total   name     city
0         1           10   15.0  Amina   Lahore
1         2           11   36.0  Bilal  Karachi
2         3           10   25.0  Amina   Lahore
3         4           12   12.0   Chen   Lahore
```

An **inner** join keeps only rows whose key appears in **both** tables. Order 5 (unknown customer) and Dara (no orders) are gone. That may be what you want, or it may silently lose data, which is why you should always know which kind of join you are using.

## The four join types

`how` chooses the join type:

```python
import pandas as pd

orders = pd.DataFrame({"order_id": [1, 2, 3, 4, 5], "customer_id": [10, 11, 10, 12, 99]})
customers = pd.DataFrame({"customer_id": [10, 11, 12, 13], "name": ["Amina", "Bilal", "Chen", "Dara"]})
for how in ["inner", "left", "right", "outer"]:
    result = orders.merge(customers, on="customer_id", how=how)
    print(how, len(result), "rows")
print(orders.merge(customers, on="customer_id", how="left"))
print(orders.merge(customers, on="customer_id", how="outer"))
```

```text
inner 4 rows
left 5 rows
right 5 rows
outer 6 rows
   order_id  customer_id   name
0         1           10  Amina
1         2           11  Bilal
2         3           10  Amina
3         4           12   Chen
4         5           99    NaN
   order_id  customer_id   name
0       1.0           10  Amina
1       3.0           10  Amina
2       2.0           11  Bilal
3       4.0           12   Chen
4       NaN           13   Dara
5       5.0           99    NaN
```

| how | keeps |
|---|---|
| `inner` | keys in both tables |
| `left` | every left row; missing right values become NaN |
| `right` | every right row |
| `outer` | every row from both |

The most common choice in analysis is **left**: keep all your main records (orders) and add details from a lookup table (customers) where available.

## Keys with different names

When the key has different names in the two tables, use `left_on` and `right_on`:

```python
import pandas as pd

orders = pd.DataFrame({"order_id": [1, 2], "cust": [10, 11], "total": [15.0, 36.0]})
customers = pd.DataFrame({"id": [10, 11], "name": ["Amina", "Bilal"]})
merged = orders.merge(customers, left_on="cust", right_on="id", how="left").drop(columns="id")
print(merged)
```

```text
   order_id  cust  total   name
0         1    10   15.0  Amina
1         2    11   36.0  Bilal
```

## Several key columns

Some records are identified by a combination, such as city and month:

```python
import pandas as pd

sales = pd.DataFrame({"city": ["Lahore", "Lahore", "Karachi"], "month": ["Nov", "Dec", "Dec"], "revenue": [100, 140, 90]})
targets = pd.DataFrame({"city": ["Lahore", "Lahore", "Karachi"], "month": ["Nov", "Dec", "Dec"], "target": [120, 130, 100]})
both = sales.merge(targets, on=["city", "month"])
both["hit_target"] = both["revenue"] >= both["target"]
print(both)
```

```text
      city month  revenue  target  hit_target
0   Lahore   Nov      100     120       False
1   Lahore   Dec      140     130        True
2  Karachi   Dec       90     100       False
```

## Overlapping column names

If both tables have a non-key column with the same name, Pandas adds suffixes `_x` and `_y`. Choose clearer ones with `suffixes`:

```python
import pandas as pd

this_year = pd.DataFrame({"city": ["Lahore", "Karachi"], "revenue": [140, 90]})
last_year = pd.DataFrame({"city": ["Lahore", "Karachi"], "revenue": [120, 95]})
compare = this_year.merge(last_year, on="city", suffixes=("_2026", "_2025"))
compare["growth_pct"] = ((compare["revenue_2026"] / compare["revenue_2025"] - 1) * 100).round(1)
print(compare)
```

```text
      city  revenue_2026  revenue_2025  growth_pct
0   Lahore           140           120        16.7
1  Karachi            90            95        -5.3
```

## Checking a merge

Merges can quietly go wrong. Three checks catch most problems.

### 1. Count rows before and after

With a left join on a lookup table, the number of rows should not change. If it grows, the lookup table has **duplicate keys**, and each order was matched more than once:

```python
import pandas as pd

orders = pd.DataFrame({"order_id": [1, 2, 3], "customer_id": [10, 11, 10]})
customers = pd.DataFrame({"customer_id": [10, 10, 11], "name": ["Amina", "Amina K.", "Bilal"]})
merged = orders.merge(customers, on="customer_id", how="left")
print(len(orders), "->", len(merged))
```

```text
3 -> 5
```

Order totals would now be double-counted.

### 2. Let Pandas validate the relationship

`validate` raises an error when the keys break the expected relationship, so the problem cannot slip through:

```python
import pandas as pd

orders = pd.DataFrame({"order_id": [1, 2, 3], "customer_id": [10, 11, 10]})
customers = pd.DataFrame({"customer_id": [10, 10, 11], "name": ["Amina", "Amina K.", "Bilal"]})
try:
    orders.merge(customers, on="customer_id", how="left", validate="many_to_one")
except Exception as error:
    print(type(error).__name__)
```

```text
MergeError
```

`"one_to_one"`, `"one_to_many"` and `"many_to_one"` are the options. Adding `validate` to important merges is a cheap safety net.

### 3. Find unmatched rows with indicator

`indicator=True` adds a `_merge` column showing where each row came from:

```python
import pandas as pd

orders = pd.DataFrame({"order_id": [1, 2, 3, 4, 5], "customer_id": [10, 11, 10, 12, 99]})
customers = pd.DataFrame({"customer_id": [10, 11, 12, 13], "name": ["Amina", "Bilal", "Chen", "Dara"]})
check = orders.merge(customers, on="customer_id", how="outer", indicator=True)
print(check["_merge"].value_counts())
print(check[check["_merge"] != "both"])
```

```text
_merge
both          4
left_only     1
right_only    1
Name: count, dtype: int64
   order_id  customer_id  name      _merge
4       NaN           13  Dara  right_only
5       5.0           99   NaN   left_only
```

This shows at once that order 5 has an unknown customer and that Dara has never ordered: both useful findings in their own right.

## Merging on the index: join

`join` is a shortcut for merging on the index, handy when the lookup table is indexed by its key:

```python
import pandas as pd

orders = pd.DataFrame({"customer_id": [10, 11, 10], "total": [15.0, 36.0, 25.0]})
customers = pd.DataFrame({"name": ["Amina", "Bilal"]}, index=pd.Index([10, 11], name="customer_id"))
print(orders.join(customers, on="customer_id"))
```

```text
   customer_id  total   name
0           10   15.0  Amina
1           11   36.0  Bilal
2           10   25.0  Amina
```

## A full example: revenue per city

```python
import pandas as pd

orders = pd.DataFrame({
    "order_id": [1, 2, 3, 4, 5],
    "customer_id": [10, 11, 10, 12, 99],
    "total": [15.0, 36.0, 25.0, 12.0, 24.0],
})
customers = pd.DataFrame({
    "customer_id": [10, 11, 12, 13],
    "city": ["Lahore", "Karachi", "Lahore", "Multan"],
})
report = (
    orders.merge(customers, on="customer_id", how="left", validate="many_to_one")
    .fillna({"city": "Unknown"})
    .groupby("city")["total"].sum()
    .sort_values(ascending=False)
)
print(report)
```

```text
city
Lahore     52.0
Karachi    36.0
Unknown    24.0
Name: total, dtype: float64
```

The left join keeps every order, `validate` guards against duplicates, and the unknown customer's order stays visible as "Unknown" instead of disappearing.

## Common mistakes

- **Using the default inner join** without noticing that unmatched rows were dropped.
- **Duplicate keys in a lookup table**, which multiply rows and inflate totals. Check counts or use `validate`.
- **Keys with different types** (`10` versus `"10"`): they never match. Convert both to the same type first.
- **Keys with stray spaces or different case** in text: clean them before merging.

## Summary

- `merge(other, on=key, how=...)` combines tables on matching keys.
- `inner` keeps matches; `left` keeps all left rows; `right` all right rows; `outer` everything.
- `left_on` / `right_on` handle different key names; a list of keys handles combined keys; `suffixes` names overlapping columns.
- Check merges: compare row counts, use `validate`, and inspect `indicator=True`.
- `join` merges on the index; clean and align key types before merging.
