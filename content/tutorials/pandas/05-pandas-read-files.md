---
title: Reading CSV files
summary: Load CSV data with read_csv - separators, headers, choosing columns, types, dates, missing values and large files.
chapter: Getting data
minutes: 12
quiz:
  - q: "Which function reads a CSV file into a DataFrame?"
    kind: single
    options: ["pd.open_csv", "pd.read_csv", "pd.load", "pd.csv"]
    correct: [1]
    explain: "pd.read_csv(path) returns a DataFrame."
  - q: "A file uses semicolons between values. What do you pass?"
    kind: single
    options: ["sep=\";\"", "delimiter=\"comma\"", "split=\";\"", "Nothing"]
    correct: [0]
    explain: "sep tells read_csv which character separates the values."
  - q: "What does `usecols=[\"date\", \"total\"]` do?"
    kind: single
    options: ["Renames columns", "Reads only those columns", "Sorts by them"]
    correct: [1]
    explain: "Reading only the columns you need saves memory and time."
  - q: "How do you make Pandas treat the text \"n/a\" as missing?"
    kind: single
    options: ["na_values=[\"n/a\"]", "missing=\"n/a\"", "dropna=\"n/a\""]
    correct: [0]
    explain: "na_values adds extra markers that should be read as NaN."
  - q: "Which argument turns a date column into real dates while reading?"
    kind: single
    options: ["dates=True", "parse_dates=[\"date\"]", "to_datetime=\"date\""]
    correct: [1]
    explain: "parse_dates converts the listed columns to datetime."
---
**CSV** (comma-separated values) is the most common format for sharing tables: spreadsheets export it, databases dump it, and most open-data portals publish it. Pandas reads CSV files with one function, `pd.read_csv`, which has sensible defaults and many options for the messy files you will meet in real life. Learning those options well saves hours of cleaning later.

The examples below first write a small file and then read it, so they run anywhere, including in Try it yourself. In your own work, you would simply point `read_csv` at a file on your computer or at a web address.

## The basics

```python
import pandas as pd

with open("sales.csv", "w", encoding="utf-8") as f:
    f.write("date,city,product,units,price\n")
    f.write("2026-12-01,Lahore,pen,10,1.5\n")
    f.write("2026-12-01,Karachi,book,3,12\n")
    f.write("2026-12-02,Lahore,book,5,12\n")
    f.write("2026-12-02,Multan,pen,8,1.5\n")

df = pd.read_csv("sales.csv")
print(df)
print(df.dtypes)
```

```text
         date     city product  units  price
0  2026-12-01   Lahore     pen     10    1.5
1  2026-12-01  Karachi    book      3   12.0
2  2026-12-02   Lahore    book      5   12.0
3  2026-12-02   Multan     pen      8    1.5
date           str
city           str
product        str
units        int64
price      float64
dtype: object
```

By default `read_csv`:

- uses the first line as column names (the **header**);
- splits values on commas;
- guesses each column's type: numbers become `int64` or `float64`, everything else text.

`read_csv` also accepts a web address, such as `pd.read_csv("https://example.com/data.csv")`, and even compressed files (`data.csv.zip`).

## Different separators

Not every "CSV" uses commas. European exports often use semicolons, and some files use tabs. Tell Pandas with `sep`:

```python
import pandas as pd

with open("prices.csv", "w", encoding="utf-8") as f:
    f.write("item;price\npen;1,50\nbook;12,00\n")

df = pd.read_csv("prices.csv", sep=";", decimal=",")
print(df)
print(df["price"].sum())
```

```text
   item  price
0   pen    1.5
1  book   12.0
13.5
```

`decimal=","` handles numbers written with a decimal comma. For tab-separated files, use `sep="\t"`.

## Headers and column names

If a file has no header row, say so and provide names:

```python
import pandas as pd

with open("raw.csv", "w", encoding="utf-8") as f:
    f.write("Amina,88\nBilal,72\nChen,95\n")

df = pd.read_csv("raw.csv", header=None, names=["student", "score"])
print(df)
```

```text
  student  score
0   Amina     88
1   Bilal     72
2    Chen     95
```

Files sometimes start with title lines or notes. `skiprows` skips them:

```python
import pandas as pd

with open("report.csv", "w", encoding="utf-8") as f:
    f.write("Monthly report\nGenerated 2026-12-01\ncity,total\nLahore,120\nKarachi,95\n")

df = pd.read_csv("report.csv", skiprows=2)
print(df)
```

```text
      city  total
0   Lahore    120
1  Karachi     95
```

## Reading only what you need

Large files load faster and use less memory if you read only some columns or rows:

```python
import pandas as pd

with open("sales.csv", "w", encoding="utf-8") as f:
    f.write("date,city,product,units,price\n")
    for i in range(1, 101):
        f.write(f"2026-12-{(i % 28) + 1:02d},City{i % 5},item{i % 7},{i % 9 + 1},{i % 4 + 0.5}\n")

few = pd.read_csv("sales.csv", usecols=["city", "units"], nrows=5)
print(few)
print(pd.read_csv("sales.csv").shape)
```

```text
    city  units
0  City1      2
1  City2      3
2  City3      4
3  City4      5
4  City0      6
(100, 5)
```

`nrows` is perfect for peeking at a huge file before loading it all.

## Choosing the index

`index_col` makes a column the row index straight away:

```python
import pandas as pd

with open("countries.csv", "w", encoding="utf-8") as f:
    f.write("code,country,population_m\nPK,Pakistan,241\nBD,Bangladesh,173\n")

df = pd.read_csv("countries.csv", index_col="code")
print(df)
print(df.loc["PK", "population_m"])
```

```text
         country  population_m
code                          
PK      Pakistan           241
BD    Bangladesh           173
241
```

## Types and dates

Pandas guesses types, but you can be explicit with `dtype`, which is useful for codes with leading zeros that must stay text. `parse_dates` turns date columns into real dates:

```python
import pandas as pd

with open("orders.csv", "w", encoding="utf-8") as f:
    f.write("order_id,postcode,ordered_on,total\n00123,05400,2026-12-01,45.5\n00124,54000,2026-12-03,12\n")

df = pd.read_csv("orders.csv", dtype={"order_id": str, "postcode": str}, parse_dates=["ordered_on"])
print(df)
print(df.dtypes)
print(df["ordered_on"].dt.day_name().tolist())
```

```text
  order_id postcode ordered_on  total
0    00123    05400 2026-12-01   45.5
1    00124    54000 2026-12-03   12.0
order_id                 str
postcode                 str
ordered_on    datetime64[us]
total                float64
dtype: object
['Tuesday', 'Thursday']
```

Without `dtype`, `00123` would become the number `123` and the leading zeros would be lost.

## Missing values

Empty cells become `NaN`. Files often use other markers too, such as `n/a`, `-` or `unknown`. List them in `na_values`:

```python
import pandas as pd

with open("survey.csv", "w", encoding="utf-8") as f:
    f.write("name,age,city\nAmina,24,Lahore\nBilal,,Karachi\nChen,n/a,-\n")

df = pd.read_csv("survey.csv", na_values=["n/a", "-"])
print(df)
print(df.isna().sum())
```

```text
    name   age     city
0  Amina  24.0   Lahore
1  Bilal   NaN  Karachi
2   Chen   NaN      NaN
name    0
age     2
city    1
dtype: int64
```

Recognising missing values correctly at load time means numeric columns stay numeric (here `age` is a float column, because `NaN` is a float).

## Encodings

Files saved by older programs may not be UTF-8. If you see a `UnicodeDecodeError`, try `encoding="latin-1"` or `encoding="cp1252"`. When **you** save files, always use UTF-8.

## Very large files

For files too big for memory, `chunksize` reads them in pieces that you process one at a time:

```python
import pandas as pd

with open("big.csv", "w", encoding="utf-8") as f:
    f.write("units\n" + "\n".join(str(i % 10) for i in range(10_000)) + "\n")

total = 0
for chunk in pd.read_csv("big.csv", chunksize=2_500):
    total += chunk["units"].sum()
print(total)
```

```text
45000
```

## A loading checklist

After loading any file, check it before you analyse it:

1. `df.shape`: the number of rows and columns you expected?
2. `df.head()`: do the values look right, and are the headers in the right place?
3. `df.dtypes`: are numbers numeric and dates dates?
4. `df.isna().sum()`: how many values are missing in each column?

The next pages cover exactly these inspection tools.

## Common mistakes

- **Wrong separator**: everything ends up in one column. Check `df.shape` and use `sep`.
- **Losing leading zeros** in IDs and postcodes. Read them as `str` with `dtype`.
- **Dates left as text.** Use `parse_dates` (or `pd.to_datetime` later).
- **Missing markers read as text**, which turns numeric columns into text. Use `na_values`.

## Summary

- `pd.read_csv(path_or_url)` loads a CSV into a DataFrame.
- `sep`, `decimal`, `header`, `names` and `skiprows` handle different layouts.
- `usecols` and `nrows` read less; `chunksize` processes huge files in parts.
- `index_col`, `dtype` and `parse_dates` control the index and types.
- `na_values` marks extra missing-value codes; check every loaded file before analysing it.
