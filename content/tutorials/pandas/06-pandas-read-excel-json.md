---
title: Reading Excel, JSON and other sources
summary: Load Excel workbooks and sheets, JSON records and nested API data, HTML-free text tables and SQL query results into DataFrames.
chapter: Getting data
minutes: 11
quiz:
  - q: "Which function reads an Excel file?"
    kind: single
    options: ["pd.read_xlsx", "pd.read_excel", "pd.open_excel", "pd.excel"]
    correct: [1]
    explain: "pd.read_excel reads .xlsx files (it needs the openpyxl package)."
  - q: "How do you read every sheet of a workbook at once?"
    kind: single
    options: ["sheet_name=\"all\"", "sheet_name=None", "sheets=True"]
    correct: [1]
    explain: "sheet_name=None returns a dictionary of DataFrames, one per sheet."
  - q: "Which function turns nested JSON records into flat columns?"
    kind: single
    options: ["pd.flatten", "pd.json_normalize", "pd.read_nested"]
    correct: [1]
    explain: "json_normalize turns nested keys into columns such as address.city."
  - q: "What does `pd.read_json(..., lines=True)` expect?"
    kind: single
    options: ["One JSON object per line", "A JSON array", "A CSV file"]
    correct: [0]
    explain: "JSON Lines files have one record per line, common for logs and exports."
  - q: "Which function runs a SQL query and returns a DataFrame?"
    kind: single
    options: ["pd.read_sql", "pd.query", "pd.sql_table"]
    correct: [0]
    explain: "pd.read_sql(query, connection) loads query results."
---
CSV is the most common format, but real data comes from many places: Excel workbooks shared by colleagues, JSON from web APIs, logs written one record per line, and databases. Pandas has a `read_...` function for each, and they all return the same thing, a DataFrame, so everything else you learn works no matter where the data came from. This page covers the sources you are most likely to meet at work.

## Excel workbooks

`pd.read_excel` reads `.xlsx` files. It needs the **openpyxl** package (`pip install openpyxl`). The example first creates a small workbook with two sheets, then reads it back:

```python
import pandas as pd

with pd.ExcelWriter("budget.xlsx") as writer:
    pd.DataFrame({"month": ["Jan", "Feb"], "spent": [420, 380]}).to_excel(writer, sheet_name="2026", index=False)
    pd.DataFrame({"month": ["Jan", "Feb"], "spent": [450, 410]}).to_excel(writer, sheet_name="2027", index=False)

first = pd.read_excel("budget.xlsx")
print(first)
print(pd.read_excel("budget.xlsx", sheet_name="2027"))
```

```text
  month  spent
0   Jan    420
1   Feb    380
  month  spent
0   Jan    450
1   Feb    410
```

By default the **first sheet** is read. Choose another with `sheet_name` (by name or by position, starting at 0).

### All sheets at once

`sheet_name=None` reads every sheet into a dictionary of DataFrames, keyed by sheet name. Combining them is then a one-liner with `concat` (covered later):

```python
import pandas as pd

with pd.ExcelWriter("budget.xlsx") as writer:
    pd.DataFrame({"month": ["Jan", "Feb"], "spent": [420, 380]}).to_excel(writer, sheet_name="2026", index=False)
    pd.DataFrame({"month": ["Jan", "Feb"], "spent": [450, 410]}).to_excel(writer, sheet_name="2027", index=False)

sheets = pd.read_excel("budget.xlsx", sheet_name=None)
print(list(sheets))
combined = pd.concat(sheets, names=["year", "row"]).reset_index(level="year")
print(combined)
```

```text
['2026', '2027']
     year month  spent
row                   
0    2026   Jan    420
1    2026   Feb    380
0    2027   Jan    450
1    2027   Feb    410
```

`read_excel` shares many options with `read_csv`: `usecols`, `skiprows`, `header`, `dtype`, `na_values` and `index_col` all work the same way. Spreadsheets made for people often have titles, merged cells and notes; `skiprows` and `usecols` (which also accepts Excel letters such as `"A:D"`) are your best friends there.

## JSON records

JSON from APIs usually arrives as a list of records. If you already have the Python data (after `json.loads` or from a library such as `requests`), pass it straight to `pd.DataFrame`. For JSON **text** or files, use `pd.read_json`:

```python
import io
import pandas as pd

text = '[{"id": 1, "city": "Lahore", "temp": 22}, {"id": 2, "city": "Karachi", "temp": 27}]'
df = pd.read_json(io.StringIO(text))
print(df)
```

```text
   id     city  temp
0   1   Lahore    22
1   2  Karachi    27
```

`io.StringIO` wraps a string so it behaves like a file; with a real file you would pass its path.

### JSON Lines

Logs and big exports often use **JSON Lines**: one JSON object per line. Add `lines=True`:

```python
import pandas as pd

with open("events.jsonl", "w", encoding="utf-8") as f:
    f.write('{"user": "amina", "action": "login"}\n')
    f.write('{"user": "bilal", "action": "purchase", "amount": 12.5}\n')
    f.write('{"user": "amina", "action": "logout"}\n')

events = pd.read_json("events.jsonl", lines=True)
print(events)
print(events["action"].value_counts())
```

```text
    user    action  amount
0  amina     login     NaN
1  bilal  purchase    12.5
2  amina    logout     NaN
action
login       1
purchase    1
logout      1
Name: count, dtype: int64
```

## Nested JSON: json_normalize

API data is often nested: an address inside a customer, a list of items inside an order. `pd.json_normalize` flattens nested dictionaries into columns with dotted names:

```python
import pandas as pd

customers = [
    {"id": 1, "name": "Amina", "address": {"city": "Lahore", "zip": "54000"}},
    {"id": 2, "name": "Bilal", "address": {"city": "Karachi", "zip": "75500"}},
]
print(pd.json_normalize(customers))
```

```text
   id   name address.city address.zip
0   1  Amina       Lahore       54000
1   2  Bilal      Karachi       75500
```

When each record contains a **list** of sub-records, `record_path` makes one row per sub-record, and `meta` copies fields from the parent:

```python
import pandas as pd

orders = [
    {"order": 101, "customer": "Amina", "items": [{"sku": "pen", "qty": 3}, {"sku": "book", "qty": 1}]},
    {"order": 102, "customer": "Chen", "items": [{"sku": "bag", "qty": 1}]},
]
lines = pd.json_normalize(orders, record_path="items", meta=["order", "customer"])
print(lines)
```

```text
    sku  qty order customer
0   pen    3   101    Amina
1  book    1   101    Amina
2   bag    1   102     Chen
```

This turns a nested API response into a tidy table with one row per order line, ready for analysis.

## Text you copy from somewhere

For quick experiments, a table pasted into a string can be read with `read_csv` and `io.StringIO`. `sep=r"\s+"` splits on any run of spaces:

```python
import io
import pandas as pd

table = """
city     temp  rain
Lahore     22   0.0
Karachi    27   1.5
Quetta      9   0.0
"""
df = pd.read_csv(io.StringIO(table), sep=r"\s+")
print(df)
print(df["temp"].mean())
```

```text
      city  temp  rain
0   Lahore    22   0.0
1  Karachi    27   1.5
2   Quetta     9   0.0
19.333333333333332
```

## Databases with SQL

Companies store most data in databases. `pd.read_sql` runs a SQL query and returns the result as a DataFrame. Python's built-in `sqlite3` module provides a small database to practise with:

```python
import sqlite3
import pandas as pd

conn = sqlite3.connect(":memory:")
conn.execute("create table sales (city text, units integer)")
conn.executemany("insert into sales values (?, ?)", [("Lahore", 10), ("Karachi", 4), ("Lahore", 6)])

df = pd.read_sql("select city, sum(units) as units from sales group by city order by units desc", conn)
print(df)
conn.close()
```

```text
      city  units
0   Lahore     16
1  Karachi      4
```

For other databases (PostgreSQL, MySQL, SQL Server) you create the connection with SQLAlchemy and pass it the same way. Doing heavy filtering and grouping in SQL, and only the final analysis in Pandas, is a good habit with very large tables.

## Other formats you may meet

| Format | Function | Notes |
|---|---|---|
| Parquet | `pd.read_parquet` | fast, compressed, keeps types; popular for big data |
| Feather | `pd.read_feather` | very fast to read and write |
| HTML tables | `pd.read_html` | reads `<table>` elements from a web page |
| Clipboard | `pd.read_clipboard` | reads what you copied from a spreadsheet |
| Stata, SAS, SPSS | `read_stata`, `read_sas`, `read_spss` | statistics software files |

## Common mistakes

- **Forgetting to install `openpyxl`** for Excel files: Pandas tells you which package is missing.
- **Reading only the first sheet** when the data is spread over several. Use `sheet_name=None`.
- **Passing nested JSON straight to `DataFrame`**, which leaves dictionaries inside cells. Use `json_normalize`.
- **Loading a whole database table** when you only need a summary. Filter and group in SQL first.

## Summary

- `pd.read_excel(path, sheet_name=...)` reads workbooks; `sheet_name=None` reads every sheet.
- `pd.read_json` reads JSON text or files; `lines=True` handles JSON Lines.
- `pd.json_normalize` flattens nested records; `record_path` and `meta` expand lists.
- `pd.read_csv(io.StringIO(text), sep=r"\s+")` reads pasted tables.
- `pd.read_sql(query, connection)` loads query results; Parquet and others have their own readers.
