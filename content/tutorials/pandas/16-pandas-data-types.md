---
title: Fixing data types
summary: Check and convert column types with astype, to_numeric and to_datetime, handle bad values, and save memory with category and smaller types.
chapter: Cleaning data
minutes: 11
quiz:
  - q: "Why does `df[\"price\"].sum()` join text instead of adding numbers?"
    kind: single
    options: ["Pandas is broken", "The column holds text, not numbers, so it must be converted first", "sum only works on integers"]
    correct: [1]
    explain: "If dtypes shows a text type for price, convert it with pd.to_numeric."
  - q: "What does `pd.to_numeric(s, errors=\"coerce\")` do with \"abc\"?"
    kind: single
    options: ["Raises an error", "Turns it into NaN", "Turns it into 0"]
    correct: [1]
    explain: "coerce converts invalid values to NaN so you can find and handle them."
  - q: "Which dtype is best for a column with a few repeated labels such as city names?"
    kind: single
    options: ["float64", "category", "datetime64"]
    correct: [1]
    explain: "category stores each distinct label once, saving memory and speeding up grouping."
  - q: "Why can't a column of whole numbers with missing values be int64?"
    kind: single
    options: ["It can", "NaN is a float, so Pandas uses float64; use the nullable Int64 type instead"]
    correct: [1]
    explain: "The capitalised Int64 dtype supports missing values (shown as <NA>)."
  - q: "Which function converts text such as \"2026-12-01\" into real dates?"
    kind: single
    options: ["pd.to_date", "pd.to_datetime", "astype(\"date\")"]
    correct: [1]
    explain: "pd.to_datetime parses text into datetime values."
---
Every column has a **dtype** (data type), and it decides what you can do with the column. Numbers can be added and averaged, dates can be compared and grouped by month, text can be searched. When data is loaded, Pandas guesses the types, and the guess is often wrong for messy files: a price column with one `"N/A"` becomes text, an ID loses its leading zeros, dates stay as plain text. Fixing types is a core cleaning step, and this page shows the tools for it.

## Checking types

```python
import pandas as pd

df = pd.DataFrame({
    "order_id": ["001", "002", "003"],
    "price": ["12.50", "8", "N/A"],
    "qty": [3, 1, 2],
    "ordered": ["2026-12-01", "2026-12-03", "2026-12-04"],
    "paid": ["yes", "no", "yes"],
})
print(df.dtypes)
```

```text
order_id      str
price         str
qty         int64
ordered       str
paid          str
dtype: object
```

Only `qty` came out as a number. `price` is text because of `"N/A"`, `ordered` is text, and `paid` is yes/no text. The signs of a wrong type are easy to spot once you know them:

```python
import pandas as pd

prices = pd.Series(["12.50", "8", "3"])
print(prices.sum())
print(prices.max())
```

```text
12.5083
8
```

Adding text joins it together, and the "maximum" is chosen alphabetically, so `"8"` beats `"12.50"`.

## astype: direct conversion

`astype` converts a column when every value is valid for the new type:

```python
import pandas as pd

df = pd.DataFrame({"qty": ["3", "1", "2"], "price": [12.5, 8.0, 3.0]})
df["qty"] = df["qty"].astype(int)
df["price_text"] = df["price"].astype(str)
print(df.dtypes)
print(df["qty"].sum())
```

```text
qty             int64
price         float64
price_text        str
dtype: object
6
```

If even one value cannot be converted, `astype` raises an error, which is safe but stops your script.

## to_numeric: numbers from messy text

`pd.to_numeric` is more flexible. With `errors="coerce"`, invalid values become `NaN` instead of stopping the program, so you can see and handle them:

```python
import pandas as pd

raw = pd.Series(["12.50", "8", "N/A", "3,5", " 7 "])
numbers = pd.to_numeric(raw, errors="coerce")
print(numbers)
print("could not convert:", raw[numbers.isna()].tolist())
```

```text
0    12.5
1     8.0
2     NaN
3     NaN
4     7.0
dtype: float64
could not convert: ['N/A', '3,5']
```

Always look at what failed: here `"3,5"` used a decimal comma. Fix such patterns with string methods first, then convert:

```python
import pandas as pd

raw = pd.Series(["12.50", "8", "N/A", "3,5", " 7 ", "Rs 1,200"])
cleaned = (
    raw.str.strip()
    .str.replace("Rs ", "", regex=False)
    .str.replace(r"^(\d+),(\d)$", r"\1.\2", regex=True)   # 3,5 -> 3.5
    .str.replace(",", "", regex=False)                     # 1,200 -> 1200
)
print(pd.to_numeric(cleaned, errors="coerce").tolist())
```

```text
[12.5, 8.0, nan, 3.5, 7.0, 1200.0]
```

## to_datetime: real dates

```python
import pandas as pd

raw = pd.Series(["2026-12-01", "2026-12-03", "not a date"])
dates = pd.to_datetime(raw, errors="coerce")
print(dates)
print(dates.dt.day_name().tolist())
```

```text
0   2026-12-01
1   2026-12-03
2          NaT
dtype: datetime64[us]
['Tuesday', 'Thursday', nan]
```

For formats such as `01/12/2026`, tell Pandas the format so days and months are not mixed up: `pd.to_datetime(s, format="%d/%m/%Y")`. The dates page covers this in detail.

## Booleans from text

Yes/no style text should become real `True`/`False` values. `map` with a dictionary is clear and catches unexpected values (they become `NaN`):

```python
import pandas as pd

paid = pd.Series(["yes", "no", "Yes", "Y", "maybe"])
as_bool = paid.str.lower().map({"yes": True, "y": True, "no": False, "n": False})
print(as_bool.tolist())
```

```text
[True, False, True, True, nan]
```

Do not use `astype(bool)` for this: every non-empty string, including `"no"`, would become `True`.

## Whole numbers with missing values

`NaN` is a float, so an integer column with a gap becomes `float64`, and IDs print as `101.0`. Pandas has **nullable** types, written with a capital letter, that allow missing values while keeping integers:

```python
import pandas as pd

ids = pd.Series([101, None, 103])
print(ids)
print(ids.astype("Int64"))
```

```text
0    101.0
1      NaN
2    103.0
dtype: float64
0     101
1    <NA>
2     103
dtype: Int64
```

`<NA>` is Pandas' missing marker for nullable types. There are nullable versions of booleans (`"boolean"`) as well.

## Text that should stay text

Codes with leading zeros (postcodes, phone numbers, product codes) must stay text. If Pandas turned them into numbers while loading, the zeros are already gone; prevent it with `dtype=str` in `read_csv`, or repair them with `zfill` when the length is fixed:

```python
import pandas as pd

postcodes = pd.Series([5400, 54000, 75500])
print(postcodes.astype(str).str.zfill(5).tolist())
```

```text
['05400', '54000', '75500']
```

## The category type

A column with a few distinct labels repeated many times (cities, product types, grades) can use the `category` dtype. Each label is stored once, which saves memory and speeds up grouping:

```python
import pandas as pd

cities = pd.Series(["Lahore", "Karachi", "Multan"] * 100_000)
print(round(cities.memory_usage(deep=True) / 1e6, 1), "MB as text")
as_cat = cities.astype("category")
print(round(as_cat.memory_usage(deep=True) / 1e6, 1), "MB as category")
print(as_cat.cat.categories.tolist())
```

```text
4.3 MB as text
0.3 MB as category
['Karachi', 'Lahore', 'Multan']
```

An **ordered** category also gives a meaningful sort order, such as S < M < L < XL (see the sorting page).

## Smaller number types

For very large data, `pd.to_numeric(..., downcast=...)` picks the smallest type that fits the values:

```python
import pandas as pd

counts = pd.Series(range(1000))
print(counts.dtype, counts.memory_usage())
small = pd.to_numeric(counts, downcast="integer")
print(small.dtype, small.memory_usage())
```

```text
int64 8132
int16 2132
```

## Converting many columns at once

Pass a dictionary to `astype` to convert several columns in one go:

```python
import pandas as pd

df = pd.DataFrame({"qty": ["3", "1"], "price": ["12.5", "8"], "city": ["Lahore", "Karachi"]})
df = df.astype({"qty": "int64", "price": "float64", "city": "category"})
print(df.dtypes)
```

```text
qty         int64
price     float64
city     category
dtype: object
```

## Common mistakes

- **Analysing before checking `dtypes`**, so sums join text and maximums are alphabetical.
- **Using `astype` on messy data**, which stops at the first bad value. Use `to_numeric(..., errors="coerce")` and inspect the failures.
- **`astype(bool)` on yes/no text**, which makes everything True.
- **Turning codes into numbers**, which loses leading zeros.

## Summary

- Check types with `df.dtypes`; text in a numeric column is the most common problem.
- `astype` converts clean data; `to_numeric` and `to_datetime` with `errors="coerce"` handle messy data.
- Map yes/no text to booleans with a dictionary.
- Nullable types (`"Int64"`, `"boolean"`) keep integers and booleans with missing values.
- Keep codes as text; use `category` and `downcast` to save memory.
