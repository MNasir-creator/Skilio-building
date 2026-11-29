---
title: Pandas introduction
summary: What Pandas is for and how to import it.
chapter: Getting started
minutes: 5
quiz:
  - q: "How is Pandas usually imported?"
    kind: single
    options: ["import pandas", "import pandas as pd", "import pd"]
    correct: [1]
    explain: "The convention is import pandas as pd."
  - q: "What is a DataFrame?"
    kind: single
    options: ["A single column of values", "A table with labelled rows and columns", "A chart"]
    correct: [1]
    explain: "A DataFrame is a 2-D table. A single column is a Series."
---
**Pandas** is a Python library for working with **tables of data**: loading them, cleaning them, and answering questions about them. It is built on NumPy.

## Installing and importing

```bash
pip install pandas
```

```python
import pandas as pd

print(pd.__version__)
```

## Two main objects

- **Series**: one column of values with labels (an index)
- **DataFrame**: a table of rows and columns, where each column is a Series

```python
import pandas as pd

data = {
    "city": ["Karachi", "Lahore", "Quetta"],
    "temp": [34, 31, 22],
}
df = pd.DataFrame(data)
print(df)
```

```text
      city  temp
0  Karachi    34
1   Lahore    31
2   Quetta    22
```

The numbers on the left (0, 1, 2) are the **index**: the row labels.

## What you will learn

1. Create Series and DataFrames
2. Read CSV files
3. Inspect, select and filter data
4. Clean missing and duplicate values
5. Group, summarise and merge tables
