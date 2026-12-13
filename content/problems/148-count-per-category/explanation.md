## What the problem asks

"How many rows per group?" is one of the most common questions in data analysis.

## The tools

- `groupby("category")` splits the rows into groups by category.
- `.size()` counts the rows in each group. The result is a **Series** whose index is the category.
- `.reset_index(name="count")` turns that Series into a DataFrame with a `category` column and a `count` column.
- Then sort by two columns with `sort_values(["count", "category"], ascending=[False, True])`.

## `size()` vs `count()`

`size()` counts rows. `count()` counts **non-missing values** in each column, so it can give different numbers when data has gaps, and it returns one column per input column.

## A shortcut

`products["category"].value_counts()` also counts. It sorts by count, but its tie order is not guaranteed to be alphabetical, so you would still need to sort.

## Walk through an example

Groups: fruit → apple, pear (2); veg → carrot (1); dairy → milk (1). Ties at 1 are sorted alphabetically: dairy before veg.

## Common mistakes

- Returning the Series instead of a DataFrame.
- Forgetting the tie-breaking sort.

## Full solution

```python
import pandas as pd


def count_per_category(products):
    counts = products.groupby("category").size().reset_index(name="count")
    counts = counts.sort_values(["count", "category"], ascending=[False, True])
    return counts.reset_index(drop=True)
```

## How fast is it?

- **Time:** O(n log n).
- **Extra memory:** O(number of categories).
