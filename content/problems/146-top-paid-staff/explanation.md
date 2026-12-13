## What the problem asks

A typical "top N" report: sort by one column, break ties with another, and keep the first rows.

## The Pandas tools

- `sort_values(by, ascending)` sorts the rows. Give it **lists** to sort by several columns with a direction for each:
  `sort_values(["salary", "name"], ascending=[False, True])` means: salary from high to low; for equal salaries, name from A to Z.
- `head(n)` keeps the first `n` rows (or all of them if there are fewer).
- `[["name", "salary"]]` (double brackets) selects columns and fixes their order.
- `reset_index(drop=True)` renumbers the rows 0, 1, 2, ... Without `drop=True`, the old index would be added as an extra column.

## Walk through an example

Sorted by salary (desc), then name: Bilal 7000, Ana 5000, Chen 5000, Dana 4000. `head(3)` keeps the first three.

## Common mistakes

- Sorting only by salary: the order of Ana and Chen would depend on the input order.
- `ascending=False` for both columns (names would be Z to A).
- `nlargest(n, "salary")` is handy, but its tie-breaking does not sort by name.

## Full solution

```python
import pandas as pd


def top_paid(staff, n):
    ordered = staff.sort_values(["salary", "name"], ascending=[False, True])
    return ordered.head(n)[["name", "salary"]].reset_index(drop=True)
```

## How fast is it?

- **Time:** O(n log n) for the sort.
- **Extra memory:** O(n).
