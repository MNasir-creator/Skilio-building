---
title: Working with text columns
summary: Clean and analyse text with the .str accessor - strip, case, replace, split, extract with patterns, contains and length.
chapter: Cleaning data
minutes: 12
quiz:
  - q: "How do you use string methods on every value of a text column?"
    kind: single
    options: ["df[\"name\"].upper()", "df[\"name\"].str.upper()", "str.upper(df[\"name\"])"]
    correct: [1]
    explain: "Text methods live under the .str accessor and apply to every value."
  - q: "What does `s.str.split(\",\", expand=True)` return?"
    kind: single
    options: ["A list", "A DataFrame with one column per piece", "A single string"]
    correct: [1]
    explain: "expand=True spreads the pieces into separate columns."
  - q: "What does `s.str.extract(r\"(\\d+)\")` do?"
    kind: single
    options: ["Deletes digits", "Pulls out the first group of digits from each value", "Counts digits"]
    correct: [1]
    explain: "extract returns the captured regex group(s) as new column(s)."
  - q: "What happens to missing values (NaN) in .str methods?"
    kind: single
    options: ["They cause an error", "They stay missing", "They become empty strings"]
    correct: [1]
    explain: "String methods skip missing values and leave them as NaN."
  - q: "Which method checks whether each value contains some text?"
    kind: single
    options: ["s.str.has()", "s.str.contains()", "s.contains()"]
    correct: [1]
    explain: "str.contains returns a boolean mask, ideal for filtering."
---
Text columns are where data is messiest. Names typed by hand have extra spaces and random capitals, cities are spelled three different ways, product codes hide numbers inside letters, and addresses squeeze several fields into one. Pandas gives every text column a **`.str` accessor** that applies Python's string methods (and more) to all values at once. This page shows the operations you will use to clean and analyse real text data.

## The .str accessor

Any string method you know from Python can be used on a whole column through `.str`:

```python
import pandas as pd

names = pd.Series(["  amina KHAN", "Bilal ahmed  ", "chen   wei"])
print(names.str.strip().tolist())
print(names.str.strip().str.title().tolist())
print(names.str.len().tolist())
```

```text
['amina KHAN', 'Bilal ahmed', 'chen   wei']
['Amina Khan', 'Bilal Ahmed', 'Chen   Wei']
[12, 13, 10]
```

Methods can be chained, each step applying to every value. Missing values are skipped and stay missing, so `.str` never crashes on gaps.

## Cleaning whitespace and case

A standard clean-up for categories such as cities: strip the ends, collapse repeated spaces, and fix the case.

```python
import pandas as pd

cities = pd.Series(["Lahore", " lahore", "LAHORE ", "Karachi", "karachi", "Multan  "])
print(cities.value_counts())
clean = cities.str.strip().str.replace(r"\s+", " ", regex=True).str.title()
print(clean.value_counts())
```

```text
Lahore      1
 lahore     1
LAHORE      1
Karachi     1
karachi     1
Multan      1
Name: count, dtype: int64
Lahore     3
Karachi    2
Multan     1
Name: count, dtype: int64
```

Before cleaning, the "same" city appeared as several different values; afterwards the counts are correct. This is one of the most valuable cleaning steps in practice.

## Replacing text

`str.replace` replaces text in every value. With `regex=True` the pattern is a regular expression; with `regex=False` it is plain text:

```python
import pandas as pd

phones = pd.Series(["0300-1234567", "(0321) 765 4321", "0333.1112222"])
digits = phones.str.replace(r"\D", "", regex=True)
print(digits.tolist())
print(pd.Series(["Rs. 1,200", "Rs. 850"]).str.replace("Rs. ", "", regex=False).tolist())
```

```text
['03001234567', '03217654321', '03331112222']
['1,200', '850']
```

`\D` means "any character that is not a digit", so the first line keeps only the digits. To change whole values (rather than parts of them), use `replace` on the Series with a dictionary: `s.replace({"KHI": "Karachi"})`.

## Splitting into parts

`str.split` breaks each value into a list. With `expand=True` the pieces become separate columns:

```python
import pandas as pd

df = pd.DataFrame({"full_name": ["Amina Khan", "Bilal Ahmed Qureshi", "Chen Wei"]})
parts = df["full_name"].str.split(" ", n=1, expand=True)
df["first"] = parts[0]
df["last"] = parts[1]
print(df)
```

```text
             full_name  first           last
0           Amina Khan  Amina           Khan
1  Bilal Ahmed Qureshi  Bilal  Ahmed Qureshi
2             Chen Wei   Chen            Wei
```

`n=1` splits only at the first space, so "Ahmed Qureshi" stays together as the last name.

`str[...]` indexes into each string or list, which gives quick access to parts:

```python
import pandas as pd

codes = pd.Series(["PK-LHE-001", "PK-KHI-017", "AE-DXB-003"])
print(codes.str[:2].tolist())
print(codes.str.split("-").str[1].tolist())
```

```text
['PK', 'PK', 'AE']
['LHE', 'KHI', 'DXB']
```

## Extracting with patterns

`str.extract` pulls out the parts of each value that match a regular expression **group** (brackets). Named groups become column names:

```python
import pandas as pd

products = pd.Series(["Notebook A5 (pack of 3)", "Pen blue (pack of 10)", "Bag large"])
print(products.str.extract(r"pack of (\d+)"))

log = pd.Series(["2026-12-01 ERROR disk full", "2026-12-02 INFO started", "2026-12-02 WARN slow"])
print(log.str.extract(r"(?P<date>\S+) (?P<level>[A-Z]+) (?P<message>.*)"))
```

```text
     0
0    3
1   10
2  NaN
         date  level    message
0  2026-12-01  ERROR  disk full
1  2026-12-02   INFO    started
2  2026-12-02   WARN       slow
```

Values without a match give `NaN`, which is easy to find and handle. `str.extractall` returns every match, not only the first.

## Testing text: contains, startswith, endswith, match

These return boolean masks, ideal for filtering:

```python
import pandas as pd

emails = pd.Series(["amina@uni.edu.pk", "bilal@gmail.com", "chen@company.com", "dara@uni.edu.pk"])
print(emails.str.endswith(".edu.pk").tolist())
print(emails[emails.str.contains("@uni")].tolist())
print(emails.str.contains(r"^[a-d]", regex=True).sum())
```

```text
[True, False, False, True]
['amina@uni.edu.pk', 'dara@uni.edu.pk']
4
```

`str.contains` uses regular expressions by default. For literal text containing `.`, `+` or brackets, add `regex=False`.

## Counting and finding

```python
import pandas as pd

reviews = pd.Series(["great course, great tutor", "good", "great value"])
print(reviews.str.count("great").tolist())
print(reviews.str.find("value").tolist())
print(reviews.str.split().str.len().tolist())
```

```text
[2, 0, 1]
[-1, -1, 6]
[4, 1, 2]
```

The last line counts words: split into lists, then take each list's length.

## Padding and formatting

```python
import pandas as pd

ids = pd.Series(["7", "42", "305"])
print(ids.str.zfill(5).tolist())
print(("ID-" + ids.str.zfill(3)).tolist())
```

```text
['00007', '00042', '00305']
['ID-007', 'ID-042', 'ID-305']
```

Joining columns of text with `+` works value by value; numbers must first be converted with `.astype(str)`.

## Combining text into one value

`str.cat` joins all values of a column, or joins columns row by row with a separator:

```python
import pandas as pd

df = pd.DataFrame({"city": ["Lahore", "Karachi"], "country": ["PK", "PK"]})
print(df["city"].str.cat(sep=", "))
print(df["city"].str.cat(df["country"], sep=" / ").tolist())
```

```text
Lahore, Karachi
['Lahore / PK', 'Karachi / PK']
```

## A cleaning recipe

Putting it together on a messy survey column:

```python
import pandas as pd

answers = pd.Series(["  Data Science", "data-science", "DATA SCIENCE ", "Web Dev", "web development", None])
clean = (
    answers.str.strip()
    .str.lower()
    .str.replace("-", " ", regex=False)
    .replace({"web dev": "web development"})
    .str.title()
)
print(clean.value_counts(dropna=False))
```

```text
Data Science       3
Web Development    2
NaN                1
Name: count, dtype: int64
```

## Common mistakes

- **Calling string methods without `.str`**: `df["name"].upper()` raises an `AttributeError`.
- **Forgetting `regex=False`** when replacing or searching for text with special characters.
- **Not cleaning categories** before counting or grouping, so one city appears as several.
- **Using `.str` on a numeric column**: convert it with `.astype(str)` first.

## Summary

- `.str` applies string methods to every value; missing values stay missing.
- Clean categories with `strip`, `lower`/`title` and `replace(r"\s+", " ")` before counting.
- `str.split(expand=True)` and `str[...]` take values apart; `str.extract` pulls out pattern groups.
- `contains`, `startswith` and `endswith` build masks for filtering.
- `count`, `find`, `len`, `zfill` and `cat` count, locate, measure, pad and join text.
