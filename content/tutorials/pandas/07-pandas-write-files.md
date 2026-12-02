---
title: Saving data to files
summary: Write DataFrames to CSV, Excel, JSON and Parquet, control the index, formats and encodings, and produce clean files for others.
chapter: Getting data
minutes: 9
quiz:
  - q: "What does `index=False` do in `df.to_csv(\"out.csv\", index=False)`?"
    kind: single
    options: ["Sorts the file", "Leaves the row labels out of the file", "Removes the header"]
    correct: [1]
    explain: "Without it, the 0, 1, 2 index is written as an extra unnamed column."
  - q: "Which method writes an Excel file?"
    kind: single
    options: ["df.to_xlsx", "df.to_excel", "df.save_excel"]
    correct: [1]
    explain: "df.to_excel(path) writes a workbook (needs openpyxl)."
  - q: "How do you write several DataFrames into one workbook as separate sheets?"
    kind: single
    options: ["Call to_excel twice with the same path", "Use pd.ExcelWriter and pass sheet_name for each", "It is not possible"]
    correct: [1]
    explain: "Calling to_excel twice on the same path would overwrite the file; ExcelWriter keeps it open."
  - q: "Which format keeps column types and is fast and compact for large data?"
    kind: single
    options: ["CSV", "Parquet", "TXT"]
    correct: [1]
    explain: "Parquet stores types and compresses data; CSV loses types and is larger."
  - q: "What does `orient=\"records\"` produce in to_json?"
    kind: single
    options: ["A list of row objects", "One object per column", "A CSV string"]
    correct: [0]
    explain: "records gives [{column: value, ...}, ...], the most common JSON shape for APIs."
---
Analysis is only useful if its results can be shared. Once your data is cleaned or summarised, you will want to save it: a CSV for a colleague, an Excel file for a manager, JSON for a web application, or Parquet for the next step of a data pipeline. Every reader on the previous pages has a matching writer: `read_csv` and `to_csv`, `read_excel` and `to_excel`, and so on. This page shows how to use them and how to produce files that other people (and programs) find easy to open.

## Writing CSV

`to_csv` writes a DataFrame to a CSV file. Without a path, it returns the CSV text, which is handy for seeing exactly what would be written:

```python
import pandas as pd

df = pd.DataFrame({"city": ["Lahore", "Karachi"], "total": [120.5, 95.25]})
print(df.to_csv())
print(df.to_csv(index=False))
```

```text
,city,total
0,Lahore,120.5
1,Karachi,95.25

city,total
Lahore,120.5
Karachi,95.25
```

The first version includes the index as an extra unnamed column at the start. Unless the index means something (such as dates or IDs), pass `index=False`. It is the most common source of mysterious "Unnamed: 0" columns when the file is read back later.

```python
import pandas as pd

df = pd.DataFrame({"city": ["Lahore", "Karachi"], "total": [120.5, 95.25]})
df.to_csv("totals.csv", index=False)
print(pd.read_csv("totals.csv"))
```

```text
      city   total
0   Lahore  120.50
1  Karachi   95.25
```

## Formatting the output

Options control how values are written:

```python
import pandas as pd

df = pd.DataFrame({
    "item": ["pen", "book", "bag"],
    "price": [1.5, 12.0, 24.99999],
    "note": ["", None, "gift"],
})
print(df.to_csv(index=False, sep=";", float_format="%.2f", na_rep="-"))
```

```text
item;price;note
pen;1.50;
book;12.00;-
bag;25.00;gift
```

- `sep` changes the separator (semicolons suit Excel in many European languages).
- `float_format="%.2f"` writes floats with two decimals.
- `na_rep` sets what is written for missing values.
- `columns=[...]` writes only some columns, in the order you choose.

### Encoding for Excel users

Excel sometimes shows non-English characters incorrectly in UTF-8 CSV files. Writing with `encoding="utf-8-sig"` adds a marker that tells Excel the file is UTF-8:

```python
import pandas as pd

df = pd.DataFrame({"city": ["Zürich", "Lahore"], "greeting": ["Grüezi", "سلام"]})
df.to_csv("greetings.csv", index=False, encoding="utf-8-sig")
print(pd.read_csv("greetings.csv", encoding="utf-8-sig"))
```

```text
     city greeting
0  Zürich   Grüezi
1  Lahore     سلام
```

## Writing Excel

`to_excel` writes a workbook (it needs `openpyxl`, like reading). To put several tables into one workbook, open a `pd.ExcelWriter` and give each a sheet name:

```python
import pandas as pd

summary = pd.DataFrame({"city": ["Lahore", "Karachi"], "revenue": [8550.0, 5400.0]})
detail = pd.DataFrame({"city": ["Lahore", "Lahore", "Karachi"], "order": [1, 2, 3]})

with pd.ExcelWriter("report.xlsx") as writer:
    summary.to_excel(writer, sheet_name="Summary", index=False)
    detail.to_excel(writer, sheet_name="Orders", index=False)

print(list(pd.read_excel("report.xlsx", sheet_name=None)))
```

```text
['Summary', 'Orders']
```

Calling `to_excel` twice with the same path would replace the file each time, so use `ExcelWriter` for multi-sheet reports.

## Writing JSON

`to_json` supports several layouts through `orient`. The two most useful:

```python
import pandas as pd

df = pd.DataFrame({"id": [1, 2], "city": ["Lahore", "Karachi"], "temp": [22, 27]})
print(df.to_json(orient="records"))
print(df.to_json(orient="records", lines=True))
```

```text
[{"id":1,"city":"Lahore","temp":22},{"id":2,"city":"Karachi","temp":27}]
{"id":1,"city":"Lahore","temp":22}
{"id":2,"city":"Karachi","temp":27}
```

- `orient="records"` produces a list of row objects: the shape web APIs and JavaScript expect.
- `lines=True` writes JSON Lines, one object per line, which suits logs and large exports.

Add `indent=2` for human-readable output and `force_ascii=False` to keep non-English characters as they are.

## Writing Parquet

**Parquet** is a column-oriented binary format used throughout the data industry. Compared with CSV it is much smaller, much faster to read and, crucially, it **remembers column types**, including dates. It needs the `pyarrow` package:

```python
import pandas as pd

df = pd.DataFrame({
    "day": pd.to_datetime(["2026-12-01", "2026-12-02"]),
    "code": ["007", "042"],
    "units": [10, 3],
})
try:
    df.to_parquet("sales.parquet")
    back = pd.read_parquet("sales.parquet")
    print(back.dtypes.astype(str).tolist())
except ImportError:
    print("Parquet needs: pip install pyarrow")
```

```text
['datetime64[us]', 'str', 'int64']
```

Each column comes back with its type: a CSV round trip would turn `day` back into text and `code` into the numbers 7 and 42, while Parquet keeps both exactly.

## Saving to a folder

Use `pathlib` to build paths and create output folders:

```python
from pathlib import Path
import pandas as pd

out = Path("output")
out.mkdir(exist_ok=True)
df = pd.DataFrame({"a": [1, 2]})
path = out / "numbers.csv"
df.to_csv(path, index=False)
print(path.exists(), path.read_text().splitlines())
```

```text
True ['a', '1', '2']
```

## Choosing a format

| Audience or purpose | Format |
|---|---|
| Anyone, any tool | CSV (`index=False`) |
| Managers and spreadsheet users | Excel, one sheet per table |
| Web apps and APIs | JSON records |
| Your own pipelines and big data | Parquet |

## Common mistakes

- **Writing the index by accident**, which creates an "Unnamed: 0" column when the file is read back.
- **Overwriting a workbook** by calling `to_excel` repeatedly on the same path.
- **Expecting CSV to keep types.** Dates become text and codes may lose leading zeros; use Parquet or re-apply types when reading.
- **Garbled characters in Excel.** Write CSV with `encoding="utf-8-sig"`.

## Summary

- Every reader has a writer: `to_csv`, `to_excel`, `to_json`, `to_parquet`.
- Pass `index=False` unless the index carries meaning.
- `sep`, `float_format`, `na_rep` and `columns` control CSV output; `utf-8-sig` helps Excel.
- `pd.ExcelWriter` writes several sheets into one workbook.
- `to_json(orient="records")` suits APIs; Parquet keeps types and is fast and compact.
