---
title: Inspecting a DataFrame
summary: Get to know a new dataset fast - head, tail, sample, info, describe, value_counts, unique values and missing data.
chapter: Exploring data
minutes: 11
quiz:
  - q: "What does `df.head()` show by default?"
    kind: single
    options: ["The column names", "The first 5 rows", "The last 5 rows", "A summary"]
    correct: [1]
    explain: "head(n) shows the first n rows; the default is 5."
  - q: "Which method shows column types, non-null counts and memory use?"
    kind: single
    options: ["df.describe()", "df.info()", "df.dtypes", "df.shape"]
    correct: [1]
    explain: "info() is the quickest structural overview of a DataFrame."
  - q: "What does `df[\"city\"].value_counts()` return?"
    kind: single
    options: ["The number of columns", "How many times each city appears", "The unique cities only"]
    correct: [1]
    explain: "value_counts counts each distinct value, most common first."
  - q: "How do you count missing values in each column?"
    kind: single
    options: ["df.missing()", "df.isna().sum()", "df.count_na()", "df.null()"]
    correct: [1]
    explain: "isna() marks missing cells as True; sum() counts the Trues per column."
  - q: "By default, which columns does describe() summarise?"
    kind: single
    options: ["All columns", "Numeric columns", "Text columns only"]
    correct: [1]
    explain: "Use describe(include=\"all\") to include text columns too."
---
Before you analyse a dataset, you need to **understand** it: how big it is, what each column contains, which types Pandas chose, whether values are missing, and whether anything looks strange. Experienced analysts spend the first few minutes with any new data running the same handful of commands. This page teaches that routine. It catches most data problems early, before they turn into wrong answers.

All examples on this page use the same small sales table:

```python
import pandas as pd

sales = pd.DataFrame({
    "order_id": [101, 102, 103, 104, 105, 106, 107, 108],
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore", None, "Quetta"],
    "product": ["pen", "book", "book", "pen", "bag", "pen", "book", "pen"],
    "units": [10, 3, 5, 8, 1, 7, 2, 4],
    "price": [1.5, 12.0, 12.0, 1.5, 25.0, 1.5, 12.0, None],
})
print(sales.shape)
```

```text
(8, 5)
```

## First and last rows: head, tail, sample

```python
import pandas as pd

sales = pd.DataFrame({
    "order_id": [101, 102, 103, 104, 105, 106, 107, 108],
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore", None, "Quetta"],
    "product": ["pen", "book", "book", "pen", "bag", "pen", "book", "pen"],
    "units": [10, 3, 5, 8, 1, 7, 2, 4],
    "price": [1.5, 12.0, 12.0, 1.5, 25.0, 1.5, 12.0, None],
})
print(sales.head(3))
print(sales.tail(2))
print(sales.sample(2, random_state=1))
```

```text
   order_id     city product  units  price
0       101   Lahore     pen     10    1.5
1       102  Karachi    book      3   12.0
2       103   Lahore    book      5   12.0
   order_id    city product  units  price
6       107     NaN    book      2   12.0
7       108  Quetta     pen      4    NaN
   order_id    city product  units  price
7       108  Quetta     pen      4    NaN
2       103  Lahore    book      5   12.0
```

`head` and `tail` show the start and end of the table. `sample` picks random rows, which is a better way to "feel" a large dataset than only looking at the top, where the data is often sorted. `random_state` makes the sample repeatable.

## Structure: info()

`info()` is the single most useful overview. It lists every column with its non-missing count and type, and the memory used:

```python
import pandas as pd

sales = pd.DataFrame({
    "order_id": [101, 102, 103, 104, 105, 106, 107, 108],
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore", None, "Quetta"],
    "product": ["pen", "book", "book", "pen", "bag", "pen", "book", "pen"],
    "units": [10, 3, 5, 8, 1, 7, 2, 4],
    "price": [1.5, 12.0, 12.0, 1.5, 25.0, 1.5, 12.0, None],
})
sales.info()
```

```text
<class 'pandas.DataFrame'>
RangeIndex: 8 entries, 0 to 7
Data columns (total 5 columns):
 #   Column    Non-Null Count  Dtype  
---  ------    --------------  -----  
 0   order_id  8 non-null      int64  
 1   city      7 non-null      str    
 2   product   8 non-null      str    
 3   units     8 non-null      int64  
 4   price     7 non-null      float64
dtypes: float64(1), int64(2), str(2)
memory usage: 524.0 bytes
```

Read it like this: 8 rows; `city` and `price` have only 7 non-null values, so one of each is missing; `units` is an integer, `price` a float. If a column you expect to be numeric shows a text type, something in it is not a number, and you will need to clean it.

## Statistics: describe()

`describe()` summarises the numeric columns: count, mean, standard deviation, minimum, quartiles and maximum:

```python
import pandas as pd

sales = pd.DataFrame({
    "order_id": [101, 102, 103, 104, 105, 106, 107, 108],
    "units": [10, 3, 5, 8, 1, 7, 2, 4],
    "price": [1.5, 12.0, 12.0, 1.5, 25.0, 1.5, 12.0, None],
})
print(sales[["units", "price"]].describe().round(2))
```

```text
       units  price
count   8.00   7.00
mean    5.00   9.36
std     3.12   8.67
min     1.00   1.50
25%     2.75   1.50
50%     4.50  12.00
75%     7.25  12.00
max    10.00  25.00
```

Look for values that do not make sense: a negative price, an age of 230, a maximum far larger than the 75% quartile. Those are often data entry errors worth investigating.

Text columns have their own summary with `include`:

```python
import pandas as pd

sales = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore", None, "Quetta"],
    "product": ["pen", "book", "book", "pen", "bag", "pen", "book", "pen"],
})
print(sales.describe(include="all"))
```

```text
          city product
count        7       8
unique       4       3
top     Lahore     pen
freq         3       4
```

For text, `unique` is the number of distinct values, `top` the most common value and `freq` how often it appears.

## Counting values

`value_counts()` counts how often each value appears, most common first. It is one of the most used methods in all of Pandas:

```python
import pandas as pd

sales = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore", None, "Quetta"],
    "product": ["pen", "book", "book", "pen", "bag", "pen", "book", "pen"],
})
print(sales["city"].value_counts())
print(sales["product"].value_counts(normalize=True).round(3))
print(sales["city"].value_counts(dropna=False))
```

```text
city
Lahore     3
Karachi    2
Multan     1
Quetta     1
Name: count, dtype: int64
product
pen     0.500
book    0.375
bag     0.125
Name: proportion, dtype: float64
city
Lahore     3
Karachi    2
Multan     1
NaN        1
Quetta     1
Name: count, dtype: int64
```

- `normalize=True` gives proportions instead of counts.
- `dropna=False` also counts the missing values, which are hidden by default.

## Distinct values

```python
import pandas as pd

sales = pd.DataFrame({
    "product": ["pen", "book", "book", "pen", "bag", "pen", "book", "pen"],
})
print(sales["product"].unique().tolist())
print(sales["product"].nunique())
```

```text
['pen', 'book', 'bag']
3
```

`unique()` lists the distinct values in the order they first appear (`.tolist()` turns them into a plain Python list); `nunique()` counts them. They are great for spotting typos such as `"Lahore"` and `"lahore "` appearing as separate cities.

## Missing values

`isna()` marks every missing cell as `True`. Summing per column counts them; `any(axis=1)` finds rows with at least one gap:

```python
import pandas as pd

sales = pd.DataFrame({
    "order_id": [101, 102, 103, 104, 105, 106, 107, 108],
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore", None, "Quetta"],
    "price": [1.5, 12.0, 12.0, 1.5, 25.0, 1.5, 12.0, None],
})
print(sales.isna().sum())
print(sales[sales.isna().any(axis=1)])
```

```text
order_id    0
city        1
price       1
dtype: int64
   order_id    city  price
6       107     NaN   12.0
7       108  Quetta    NaN
```

The cleaning page shows what to do about missing values.

## A quick numeric check

Simple aggregations on columns answer "does this look right?" questions instantly:

```python
import pandas as pd

sales = pd.DataFrame({
    "units": [10, 3, 5, 8, 1, 7, 2, 4],
    "price": [1.5, 12.0, 12.0, 1.5, 25.0, 1.5, 12.0, None],
})
print("total units:", sales["units"].sum())
print("price range:", sales["price"].min(), "to", sales["price"].max())
print("correlation:", round(sales["units"].corr(sales["price"]), 2))
```

```text
total units: 40
price range: 1.5 to 25.0
correlation: -0.89
```

Here, orders with more units tend to have cheaper items (a negative correlation), which makes sense: people buy many pens but one bag.

## Display options

For wide tables, Pandas hides some columns with `...`. You can change display settings:

```python
import pandas as pd

pd.set_option("display.max_columns", 50)
pd.set_option("display.precision", 2)
df = pd.DataFrame({"x": [1 / 3, 2 / 3]})
print(df)
```

```text
      x
0  0.33
1  0.67
```

These change only how values are **shown**, never the data itself.

## The inspection routine

For every new dataset, run:

1. `df.shape` and `df.head()`: size and first impression.
2. `df.info()`: types and missing counts.
3. `df.describe()`: ranges and suspicious values.
4. `value_counts()` on key text columns: categories and typos.
5. `df.isna().sum()`: where the gaps are.

## Common mistakes

- **Analysing without inspecting first**, and only later finding out that a numeric column was text.
- **Only looking at `head()`**, which shows the top of sorted data. Use `sample()` too.
- **Forgetting that `value_counts` hides missing values.** Use `dropna=False`.
- **Treating `print(df.info())` output as data.** `info()` prints directly and returns `None`.

## Summary

- `head`, `tail` and `sample` show rows; `shape` gives the size.
- `info()` shows types and non-missing counts; `describe()` summarises numbers (and text with `include="all"`).
- `value_counts`, `unique` and `nunique` explore categories.
- `isna().sum()` counts missing values per column.
- Display options change how data is shown, not the data.
