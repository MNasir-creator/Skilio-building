---
title: Filtering rows
summary: Keep only the rows you need with boolean masks, several conditions, isin, between, text matches and query().
chapter: Exploring data
minutes: 12
quiz:
  - q: "Which operator combines two conditions so that both must be true?"
    kind: single
    options: ["and", "&", "&&", "+"]
    correct: [1]
    explain: "In Pandas use & (and), | (or) and ~ (not), with brackets around each condition."
  - q: "Why do conditions need brackets, as in `(df.a > 1) & (df.b < 5)`?"
    kind: single
    options: ["Style only", "& is applied before > and <, so without brackets the expression is evaluated in the wrong order", "Brackets make it faster"]
    correct: [1]
    explain: "& binds more tightly than comparisons, so always wrap each comparison."
  - q: "What does `df[df[\"city\"].isin([\"Lahore\", \"Multan\"])]` return?"
    kind: single
    options: ["Rows where city is Lahore or Multan", "Rows where city is both", "A list of cities"]
    correct: [0]
    explain: "isin checks membership in a list of allowed values."
  - q: "What does `~` do in a filter?"
    kind: single
    options: ["Approximately equal", "Negates the condition (not)", "Rounds values"]
    correct: [1]
    explain: "~mask keeps the rows where mask is False."
  - q: "Which call keeps rows where units is from 5 to 10 inclusive?"
    kind: single
    options: ["df[df.units.between(5, 10)]", "df[5 < df.units < 10]", "df.between(\"units\", 5, 10)"]
    correct: [0]
    explain: "between includes both ends by default; chained comparisons do not work on a Series."
---
**Filtering** means keeping only the rows that match a condition: orders over 100, customers from Lahore, sensors that reported an error. It is how you focus an analysis on what matters. In Pandas, filtering is done with **boolean masks**: a Series of True and False values, one per row. Put a mask inside square brackets and only the True rows remain. Once you understand masks, every kind of filter is just a different way of building one.

The examples use this order table:

```python
import pandas as pd

orders = pd.DataFrame({
    "order": [1, 2, 3, 4, 5, 6, 7],
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Quetta", "Karachi", "Lahore"],
    "product": ["pen", "Notebook", "book", "pen", "bag", "notebook pro", "bag"],
    "units": [10, 3, 5, 8, 1, 12, 2],
    "total": [15.0, 36.0, 60.0, 12.0, 25.0, 30.0, 50.0],
})
print(orders)
```

```text
   order     city       product  units  total
0      1   Lahore           pen     10   15.0
1      2  Karachi      Notebook      3   36.0
2      3   Lahore          book      5   60.0
3      4   Multan           pen      8   12.0
4      5   Quetta           bag      1   25.0
5      6  Karachi  notebook pro     12   30.0
6      7   Lahore           bag      2   50.0
```

## A single condition

A comparison on a column returns a mask:

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Quetta"],
    "total": [15.0, 36.0, 60.0, 12.0, 25.0],
})
mask = orders["total"] > 20
print(mask)
print(orders[mask])
```

```text
0    False
1     True
2     True
3    False
4     True
Name: total, dtype: bool
      city  total
1  Karachi   36.0
2   Lahore   60.0
4   Quetta   25.0
```

Usually you write the condition directly inside the brackets: `orders[orders["total"] > 20]`. Read it as "orders where total is greater than 20".

## Several conditions: &, | and ~

Combine masks with `&` (and), `|` (or) and `~` (not). Wrap **every** condition in brackets:

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Quetta", "Karachi", "Lahore"],
    "units": [10, 3, 5, 8, 1, 12, 2],
    "total": [15.0, 36.0, 60.0, 12.0, 25.0, 30.0, 50.0],
})
print(orders[(orders["city"] == "Lahore") & (orders["total"] >= 50)])
print(orders[(orders["units"] >= 10) | (orders["total"] >= 50)])
print(orders[~(orders["city"] == "Lahore")])
```

```text
     city  units  total
2  Lahore      5   60.0
6  Lahore      2   50.0
      city  units  total
0   Lahore     10   15.0
2   Lahore      5   60.0
5  Karachi     12   30.0
6   Lahore      2   50.0
      city  units  total
1  Karachi      3   36.0
3   Multan      8   12.0
4   Quetta      1   25.0
5  Karachi     12   30.0
```

Python's words `and`, `or` and `not` do **not** work with masks; they raise `ValueError: The truth value of a Series is ambiguous`. Use the symbols.

For complex filters, name the masks. It makes the code read like the business rule:

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Quetta", "Karachi", "Lahore"],
    "units": [10, 3, 5, 8, 1, 12, 2],
    "total": [15.0, 36.0, 60.0, 12.0, 25.0, 30.0, 50.0],
})
big_order = orders["total"] >= 30
bulk = orders["units"] >= 10
priority = big_order | bulk
print(orders[priority])
print(priority.sum(), "priority orders")
```

```text
      city  units  total
0   Lahore     10   15.0
1  Karachi      3   36.0
2   Lahore      5   60.0
5  Karachi     12   30.0
6   Lahore      2   50.0
5 priority orders
```

Summing a mask counts its True values, a quick way to answer "how many rows match?".

## isin: one of several values

`isin` replaces long chains of `|`:

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Quetta"],
    "total": [15.0, 36.0, 60.0, 12.0, 25.0],
})
north = ["Lahore", "Multan"]
print(orders[orders["city"].isin(north)])
print(orders[~orders["city"].isin(north)])
```

```text
     city  total
0  Lahore   15.0
2  Lahore   60.0
3  Multan   12.0
      city  total
1  Karachi   36.0
4   Quetta   25.0
```

## between: ranges

`between(low, high)` keeps values in a range, **including** both ends by default:

```python
import pandas as pd

orders = pd.DataFrame({
    "order": [1, 2, 3, 4, 5],
    "units": [10, 3, 5, 8, 1],
})
print(orders[orders["units"].between(3, 8)])
print(orders[orders["units"].between(3, 8, inclusive="neither")])
```

```text
   order  units
1      2      3
2      3      5
3      4      8
   order  units
2      3      5
```

## Filtering text

Text columns have `.str` methods that return masks: `contains`, `startswith`, `endswith`, and more. `case=False` ignores capital letters:

```python
import pandas as pd

orders = pd.DataFrame({
    "product": ["pen", "Notebook", "book", "pen", "bag", "notebook pro", "bag"],
    "total": [15.0, 36.0, 60.0, 12.0, 25.0, 30.0, 50.0],
})
print(orders[orders["product"].str.contains("book", case=False)])
print(orders[orders["product"].str.startswith("b")])
```

```text
        product  total
1      Notebook   36.0
2          book   60.0
5  notebook pro   30.0
  product  total
2    book   60.0
4     bag   25.0
6     bag   50.0
```

`str.contains` treats its argument as a regular expression by default; pass `regex=False` to search for text containing symbols like `.` or `(` literally.

## Missing values in filters

Comparisons with missing values (`NaN`) are always False, so rows with missing data quietly disappear from filters. Use `isna` and `notna` to select them on purpose:

```python
import pandas as pd

people = pd.DataFrame({"name": ["Amina", "Bilal", "Chen"], "age": [24, None, 31]})
print(people[people["age"] > 20])
print(people[people["age"].isna()])
```

```text
    name   age
0  Amina  24.0
2   Chen  31.0
    name  age
1  Bilal  NaN
```

Bilal is missing from the first result because his age is unknown. If that matters, handle missing values before filtering (see the cleaning page).

## query(): filters as text

`query` lets you write conditions as a readable string, using column names directly and the words `and`, `or`, `not`. Use `@` to refer to Python variables:

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Quetta", "Karachi", "Lahore"],
    "units": [10, 3, 5, 8, 1, 12, 2],
    "total": [15.0, 36.0, 60.0, 12.0, 25.0, 30.0, 50.0],
})
minimum = 30
print(orders.query("city == 'Lahore' and total >= @minimum"))
print(orders.query("city in ['Karachi', 'Quetta'] or units > 9"))
```

```text
     city  units  total
2  Lahore      5   60.0
6  Lahore      2   50.0
      city  units  total
0   Lahore     10   15.0
1  Karachi      3   36.0
4   Quetta      1   25.0
5  Karachi     12   30.0
```

`query` is popular for its readability, especially in notebooks. Column names with spaces must be wrapped in backticks inside the string: `` `unit price` > 5 ``.

## Filtering and selecting columns together

`.loc` filters rows and picks columns in one step:

```python
import pandas as pd

orders = pd.DataFrame({
    "order": [1, 2, 3, 4, 5],
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Quetta"],
    "total": [15.0, 36.0, 60.0, 12.0, 25.0],
})
print(orders.loc[orders["total"] > 20, ["order", "total"]])
```

```text
   order  total
1      2   36.0
2      3   60.0
4      5   25.0
```

## Top and bottom rows

To get "the 3 biggest orders", use `nlargest` and `nsmallest` instead of a filter:

```python
import pandas as pd

orders = pd.DataFrame({
    "order": [1, 2, 3, 4, 5, 6, 7],
    "total": [15.0, 36.0, 60.0, 12.0, 25.0, 30.0, 50.0],
})
print(orders.nlargest(3, "total"))
print(orders.nsmallest(2, "total")["order"].tolist())
```

```text
   order  total
2      3   60.0
6      7   50.0
1      2   36.0
[4, 1]
```

## Common mistakes

- **Using `and` / `or`** instead of `&` / `|`.
- **Missing brackets** around each condition in a combined filter.
- **Chained comparisons** like `3 < df["units"] < 8`, which do not work on a Series; use `between`.
- **Forgetting that NaN never matches**, so rows silently disappear from filters.
- **Changing a filtered result** expecting the original to change. Use `df.loc[mask, col] = value`.

## Summary

- A boolean mask (one True/False per row) inside `[]` keeps the True rows.
- Combine masks with `&`, `|`, `~`, wrapping each condition in brackets.
- `isin` matches a list of values; `between` matches a range; `.str` methods match text.
- `isna` / `notna` select missing or present values; `query` writes filters as text.
- `nlargest` / `nsmallest` get top and bottom rows; `mask.sum()` counts matches.
