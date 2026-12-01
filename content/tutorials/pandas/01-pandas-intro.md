---
title: Pandas introduction
summary: What Pandas is, why analysts use it, and a first taste of loading, exploring and summarising a table in a few lines.
chapter: Getting started
minutes: 10
quiz:
  - q: "How is Pandas usually imported?"
    kind: single
    options: ["import pandas", "import pandas as pd", "import pd", "from pandas import *"]
    correct: [1]
    explain: "The convention, used in almost all code and documentation, is import pandas as pd."
  - q: "What is a DataFrame?"
    kind: single
    options: ["A single column of values", "A table with labelled rows and columns", "A chart", "A file format"]
    correct: [1]
    explain: "A DataFrame is a two-dimensional table. A single column is a Series."
  - q: "Which library is Pandas built on?"
    kind: single
    options: ["NumPy", "Django", "Matplotlib", "Flask"]
    correct: [0]
    explain: "Pandas stores its columns in NumPy-style arrays, which makes it fast."
  - q: "Which tasks is Pandas good at? (Choose all that apply.)"
    kind: multiple
    options: ["Reading CSV and Excel files", "Cleaning messy data", "Grouping and summarising", "Building mobile apps"]
    correct: [0, 1, 2]
    explain: "Pandas is for tabular data: loading, cleaning, transforming and analysing it."
  - q: "Why is Pandas faster than looping over rows in plain Python?"
    kind: single
    options: ["It uses more memory", "Operations work on whole columns at once in optimised code", "It skips some rows"]
    correct: [1]
    explain: "Vectorised operations on whole columns run in fast compiled code."
---
**Pandas** is the most popular Python library for working with **tables of data**: the kind of data you would otherwise keep in a spreadsheet. With a few lines of code you can load a file with millions of rows, clean up messy values, combine tables, and answer questions such as "which city had the highest sales last month?". Data analysts, scientists, engineers and finance teams use Pandas every day, and it is often the first tool a company expects a data candidate to know.

This course assumes you know basic Python (variables, lists, dictionaries, functions and loops). If not, complete the Python course first. Knowing NumPy helps but is not required.

## Why not just use a spreadsheet?

Spreadsheets are great for small, one-off tasks. Pandas shines when:

- the data is **large** (hundreds of thousands of rows make spreadsheets slow);
- the work must be **repeated**: next month you re-run the same script on new data, instead of clicking through the same steps again;
- the steps must be **checked**: a script records exactly what was done, so a colleague can review it;
- the data comes from **several sources** that must be joined together.

## Installing and importing

Pandas is installed with pip, and on this site it is already available in **Try it yourself**:

```text
pip install pandas
```

By convention, everyone imports it under the short name `pd`:

```python
import pandas as pd

print(pd.__version__.split(".")[0])
```

```text
3
```

This course is written for **Pandas 3**. Most examples also work with Pandas 2; where there is a difference, the page says so.

## The two main structures

Pandas has two core building blocks:

- A **Series**: one column of values, with labels (an **index**) for each value.
- A **DataFrame**: a table made of several Series that share the same index, like a spreadsheet with named columns.

```python
import pandas as pd

temps = pd.Series([31, 28, 35], index=["Lahore", "Karachi", "Multan"])
print(temps)
```

```text
Lahore     31
Karachi    28
Multan     35
dtype: int64
```

```python
import pandas as pd

df = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Multan"],
    "temp": [31, 28, 35],
    "rain_mm": [0.0, 2.5, 0.0],
})
print(df)
```

```text
      city  temp  rain_mm
0   Lahore    31      0.0
1  Karachi    28      2.5
2   Multan    35      0.0
```

The numbers 0, 1, 2 on the left are the **index**: the row labels. You will learn to create and use both structures on the next pages.

## A first analysis

Here is a taste of what a typical Pandas workflow looks like. Don't worry about every detail yet; each step has its own page later.

```python
import pandas as pd

sales = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Multan", "Karachi", "Lahore"],
    "product": ["pen", "book", "book", "pen", "pen", "pen"],
    "units": [10, 3, 5, 8, 12, 7],
    "price": [1.5, 12.0, 12.0, 1.5, 1.5, 1.5],
})

sales["revenue"] = sales["units"] * sales["price"]
print(sales.head(3))
print()
print("Total revenue:", sales["revenue"].sum())
print()
print(sales.groupby("city")["revenue"].sum().sort_values(ascending=False))
```

```text
      city product  units  price  revenue
0   Lahore     pen     10    1.5     15.0
1  Karachi    book      3   12.0     36.0
2   Lahore    book      5   12.0     60.0

Total revenue: 151.5

city
Lahore     85.5
Karachi    54.0
Multan     12.0
Name: revenue, dtype: float64
```

In a few lines the code:

1. built a table of sales;
2. added a new column calculated from two others, for every row at once;
3. totalled a column;
4. grouped the rows by city and summed each group, sorted from highest to lowest.

## Vectorised operations: the key idea

Notice that `sales["units"] * sales["price"]` multiplied **whole columns**, with no loop. This is called a **vectorised** operation. Pandas runs it in fast, compiled code, which is dramatically quicker than a Python `for` loop over the rows, and it is shorter to write. Thinking in whole columns instead of single rows is the most important habit to build in this course.

```python
import pandas as pd

prices = pd.Series([100, 250, 80])
print(prices * 1.17)
print(prices[prices > 90])
```

```text
0    117.0
1    292.5
2     93.6
dtype: float64
0    100
1    250
dtype: int64
```

The second line shows another vectorised idea: `prices > 90` produces True or False for every value, and using it inside the brackets keeps only the matching rows. This is called **boolean filtering**, and it has its own page.

## What you will learn in this course

1. **Getting started**: Series and DataFrames, and creating them from Python data.
2. **Getting data**: reading CSV, Excel and JSON files, and saving results.
3. **Exploring**: inspecting, selecting, filtering, sorting and adding columns.
4. **Cleaning**: missing values, duplicates, data types, text and dates.
5. **Analysis**: statistics, grouping, pivot tables, reshaping, merging, time series and charts.
6. **A final project**: a complete sales analysis from raw data to findings.

## Common mistakes

- **Importing without the alias**: `import pandas` works, but every example you find online uses `pd`.
- **Looping over rows** to calculate a new column. Use column operations instead.
- **Confusing a Series with a DataFrame**: one column versus a whole table.
- **Expecting changes to stick without assignment**: most Pandas methods return a new object, so write `df = df.sort_values(...)`.

## Summary

- Pandas is Python's library for tabular data; import it as `pd`.
- A Series is one labelled column; a DataFrame is a table of columns sharing an index.
- Operations work on whole columns at once (vectorised), which is fast and concise.
- Typical work: load, clean, transform, group and summarise, all in a repeatable script.
