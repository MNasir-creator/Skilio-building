---
title: Pandas reading files
summary: Load CSV and Excel files and save results.
chapter: Getting data
minutes: 6
quiz:
  - q: "Which function reads a CSV file into a DataFrame?"
    kind: single
    options: ["pd.open_csv()", "pd.read_csv()", "pd.load()"]
    correct: [1]
    explain: "pd.read_csv(\"file.csv\") returns a DataFrame."
  - q: "Why pass `index=False` to `to_csv()`?"
    kind: single
    options: ["To make the file smaller", "To avoid writing the row numbers as an extra column", "To sort the rows"]
    correct: [1]
    explain: "Without it, the index is saved as an unnamed first column."
---
Real data usually comes from files. **CSV** (comma-separated values) is the most common format.

Example file `sales.csv`:

```text
date,city,amount
2026-01-03,Lahore,1200
2026-01-03,Karachi,950
2026-01-04,Lahore,700
```

## Reading a CSV

```python
import pandas as pd

df = pd.read_csv("sales.csv")
print(df)
```

## Useful options

```python
df = pd.read_csv(
    "sales.csv",
    parse_dates=["date"],    # read the date column as dates
    usecols=["date", "amount"],  # only these columns
)
```

Other common options: `sep=";"` for semicolon files, `encoding="utf-8"` for special characters, `nrows=100` to load only the first rows.

## Other formats

```python
pd.read_excel("report.xlsx")       # needs: pip install openpyxl
pd.read_json("data.json")
```

## Saving

```python
df.to_csv("clean_sales.csv", index=False)
```

`index=False` stops Pandas from writing the row numbers as an extra column.
