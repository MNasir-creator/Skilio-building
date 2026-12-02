---
title: apply, map and replace
summary: Run your own functions on values, rows and columns with map and apply, swap values with replace, and know when a vectorised version is better.
chapter: Cleaning data
minutes: 11
quiz:
  - q: "What does `s.map({\"M\": \"Male\", \"F\": \"Female\"})` do to a value not in the dictionary?"
    kind: single
    options: ["Leaves it unchanged", "Turns it into NaN", "Raises an error"]
    correct: [1]
    explain: "map with a dictionary returns NaN for keys it does not know. replace leaves them unchanged."
  - q: "What does `df.apply(func, axis=1)` pass to func?"
    kind: single
    options: ["Each column", "Each row, as a Series", "Each single value"]
    correct: [1]
    explain: "axis=1 means row by row; the default axis=0 passes each column."
  - q: "Why is a vectorised expression usually better than apply?"
    kind: single
    options: ["It is shorter and much faster", "apply does not work on numbers", "There is no difference"]
    correct: [0]
    explain: "apply calls a Python function once per value or row, which is slow on large data."
  - q: "Which method changes only the values you list and leaves the rest alone?"
    kind: single
    options: ["map", "replace", "astype"]
    correct: [1]
    explain: "replace swaps listed values and keeps all others unchanged."
  - q: "What does `pipe` do in a method chain?"
    kind: single
    options: ["Saves to a file", "Passes the whole DataFrame to your function so you can use it inside a chain", "Runs code in parallel"]
    correct: [1]
    explain: "df.pipe(f) is the same as f(df), but it fits in a chain of methods."
---
Pandas has a built-in method for most jobs, but sometimes you need your **own** logic: a special pricing rule, a custom category, a calculation that depends on several columns. The tools for this are `map` (value by value), `apply` (per value, per row or per column) and `replace` (swap specific values). They are flexible and easy to understand. They are also slower than vectorised operations, so this page also shows how to tell when a faster alternative exists.

## map: transform each value of a Series

`map` accepts a **dictionary** (lookup) or a **function** (calculation):

```python
import pandas as pd

codes = pd.Series(["LHE", "KHI", "ISB", "XYZ"])
print(codes.map({"LHE": "Lahore", "KHI": "Karachi", "ISB": "Islamabad"}).tolist())

prices = pd.Series([1200, 850, 4300])
print(prices.map(lambda p: f"Rs {p:,}").tolist())
```

```text
['Lahore', 'Karachi', 'Islamabad', nan]
['Rs 1,200', 'Rs 850', 'Rs 4,300']
```

With a dictionary, values that are not keys become `NaN` (`"XYZ"` here). That is useful: it shows exactly which codes your mapping is missing.

## replace: swap specific values

`replace` changes only the values you list and leaves everything else as it was:

```python
import pandas as pd

cities = pd.Series(["LHE", "Karachi", "ISB", "Multan"])
print(cities.replace({"LHE": "Lahore", "ISB": "Islamabad"}).tolist())
print(pd.Series([0, 5, -1, 3]).replace([0, -1], 999).tolist())
```

```text
['Lahore', 'Karachi', 'Islamabad', 'Multan']
[999, 5, 999, 3]
```

Use `map` when every value must be translated (and you want to spot unknown ones); use `replace` to fix a few specific values.

## apply on a Series

`Series.apply` calls a function on each value. It is like `map` with a function, and is convenient for longer logic written with `def`:

```python
import pandas as pd

def shipping_band(weight_kg):
    if weight_kg <= 1:
        return "small"
    if weight_kg <= 5:
        return "medium"
    return "large"

weights = pd.Series([0.4, 2.5, 7.0, 1.0])
print(weights.apply(shipping_band).tolist())
```

```text
['small', 'medium', 'large', 'small']
```

## apply on rows: axis=1

When the logic needs **several columns** of the same row, use `DataFrame.apply(func, axis=1)`. The function receives each row as a Series, indexed by column name:

```python
import pandas as pd

orders = pd.DataFrame({
    "customer": ["Amina", "Bilal", "Chen"],
    "total": [4500, 1200, 9800],
    "member": [True, False, True],
})

def discount(row):
    if row["member"] and row["total"] >= 5000:
        return 0.15
    if row["member"]:
        return 0.05
    return 0.0

orders["discount"] = orders.apply(discount, axis=1)
orders["to_pay"] = orders["total"] * (1 - orders["discount"])
print(orders)
```

```text
  customer  total  member  discount  to_pay
0    Amina   4500    True      0.05  4275.0
1    Bilal   1200   False      0.00  1200.0
2     Chen   9800    True      0.15  8330.0
```

## apply on columns: axis=0

With the default `axis=0`, the function receives each **column**. This is handy for column-wise summaries that no built-in method covers:

```python
import pandas as pd

scores = pd.DataFrame({"python": [88, 72, 95], "sql": [75, 90, 60], "excel": [80, 85, 70]})
print(scores.apply(lambda col: col.max() - col.min()))
print(scores.apply(lambda col: (col >= 75).mean()).round(2))
```

```text
python    23
sql       30
excel     15
dtype: int64
python    0.67
sql       0.67
excel     0.67
dtype: float64
```

The second line gives the share of students scoring at least 75 in each subject.

## Prefer vectorised versions when they exist

`apply` runs a Python function once per row, which is slow for large data. Most rules can be written with column operations, `np.where`, `np.select`, `clip` or the `.str` and `.dt` accessors. The discount rule above, vectorised:

```python
import numpy as np
import pandas as pd

orders = pd.DataFrame({
    "customer": ["Amina", "Bilal", "Chen"],
    "total": [4500, 1200, 9800],
    "member": [True, False, True],
})
orders["discount"] = np.select(
    [orders["member"] & (orders["total"] >= 5000), orders["member"]],
    [0.15, 0.05],
    default=0.0,
)
print(orders)
```

```text
  customer  total  member  discount
0    Amina   4500    True      0.05
1    Bilal   1200   False      0.00
2     Chen   9800    True      0.15
```

The difference in speed is easy to measure:

```python
import time
import numpy as np
import pandas as pd

df = pd.DataFrame({"a": np.arange(200_000), "b": np.arange(200_000)})

start = time.perf_counter()
slow = df.apply(lambda r: r["a"] + r["b"], axis=1)
t_apply = time.perf_counter() - start

start = time.perf_counter()
fast = df["a"] + df["b"]
t_vector = time.perf_counter() - start

print(slow.equals(fast), t_vector < t_apply)
```

```text
True True
```

Both give the same result, but the vectorised version is typically hundreds of times faster. (The exact times depend on your computer, so only the comparison is printed.)

A good rule: start with a vectorised expression; reach for `apply` when the logic is genuinely complex, the data is small, or readability matters more than speed.

## DataFrame.map: every single cell

`DataFrame.map` applies a function to every cell of a DataFrame, which is handy for formatting a whole table:

```python
import pandas as pd

table = pd.DataFrame({"jan": [1234.5, 99.0], "feb": [2210.25, 150.0]}, index=["Lahore", "Karachi"])
print(table.map(lambda v: f"{v:,.0f}"))
```

```text
           jan    feb
Lahore   1,234  2,210
Karachi     99    150
```

(In older Pandas versions this method was called `applymap`.)

## pipe: your own steps in a chain

`pipe` passes the whole DataFrame to a function, so custom steps fit into a method chain:

```python
import pandas as pd

def drop_test_orders(df):
    return df[~df["customer"].str.startswith("test")]

def add_revenue(df, tax=0.0):
    return df.assign(revenue=df["units"] * df["price"] * (1 + tax))

orders = pd.DataFrame({
    "customer": ["Amina", "test-user", "Chen"],
    "units": [2, 5, 1],
    "price": [100.0, 100.0, 250.0],
})
result = orders.pipe(drop_test_orders).pipe(add_revenue, tax=0.17)
print(result)
```

```text
  customer  units  price  revenue
0    Amina      2  100.0    234.0
2     Chen      1  250.0    292.5
```

Naming each step as a function makes a cleaning pipeline easy to read, test and reuse.

## Common mistakes

- **Forgetting `axis=1`** when the function needs a row: without it, the function receives whole columns.
- **Using `map` with an incomplete dictionary**, then not noticing the new `NaN` values.
- **Using `apply` for simple arithmetic** that a column expression does faster.
- **Returning nothing from the function**, which fills the column with `None`.

## Summary

- `Series.map` translates values with a dictionary or a function; unknown keys give `NaN`.
- `replace` swaps specific values and keeps the rest.
- `Series.apply` runs a function per value; `DataFrame.apply(axis=1)` per row; `axis=0` per column.
- Vectorised expressions, `np.where` and `np.select` are far faster; prefer them for big data.
- `DataFrame.map` formats every cell; `pipe` puts your own functions into method chains.
