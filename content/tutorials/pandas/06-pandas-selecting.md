---
title: Pandas selecting and filtering
summary: loc, iloc and conditions to pick rows and columns.
chapter: Working with data
minutes: 8
quiz:
  - q: "What is the difference between `loc` and `iloc`?"
    kind: single
    options: ["loc uses labels, iloc uses positions", "loc is faster", "There is no difference"]
    correct: [0]
    explain: "loc selects by row/column labels; iloc selects by integer position."
  - q: "How do you keep rows where `city` is Lahore AND `age` is over 25?"
    kind: single
    options: ["df[df.city == \"Lahore\" and df.age > 25]", "df[(df[\"city\"] == \"Lahore\") & (df[\"age\"] > 25)]", "df.filter(Lahore, 25)"]
    correct: [1]
    explain: "Use & between conditions, each wrapped in brackets. Python's and does not work on columns."
---
```python
import pandas as pd

df = pd.DataFrame({
    "name": ["Ali", "Sara", "Omar", "Hina"],
    "age": [23, 31, 40, 27],
    "city": ["Lahore", "Karachi", "Lahore", "Quetta"],
})
```

## Filtering rows with a condition

```python
print(df[df["age"] > 25])
```

```text
   name  age     city
1  Sara   31  Karachi
2  Omar   40   Lahore
3  Hina   27   Quetta
```

Combine conditions with `&` (and), `|` (or), `~` (not). Wrap each condition in brackets:

```python
lahore_over_25 = df[(df["city"] == "Lahore") & (df["age"] > 25)]
print(lahore_over_25)   # Omar
```

Match one of several values with `isin()`:

```python
print(df[df["city"].isin(["Lahore", "Quetta"])])
```

## loc: by label

```python
print(df.loc[0])                    # row with index label 0
print(df.loc[df["age"] > 30, "name"])  # names of people over 30
print(df.loc[1:2, ["name", "city"]])    # rows 1 to 2 INCLUDING 2
```

## iloc: by position

```python
print(df.iloc[0])          # first row
print(df.iloc[-1])         # last row
print(df.iloc[0:2, 0:2])   # first 2 rows, first 2 columns (end excluded)
```

Remember: `loc` slices **include** the end label; `iloc` slices **exclude** the end position, like Python lists.

## Changing values with loc

```python
df.loc[df["city"] == "Quetta", "city"] = "QTA"
```
