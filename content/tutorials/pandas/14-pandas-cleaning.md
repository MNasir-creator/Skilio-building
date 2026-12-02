---
title: Handling missing data
summary: Find, count, drop and fill missing values (NaN) - with constants, statistics, forward fill and interpolation - and decide what is right for your analysis.
chapter: Cleaning data
minutes: 13
quiz:
  - q: "What does `df.dropna()` do by default?"
    kind: single
    options: ["Drops columns with any missing value", "Drops rows with any missing value", "Fills missing values with 0"]
    correct: [1]
    explain: "dropna removes rows that have at least one missing value; use subset= or axis=1 to change that."
  - q: "How do you fill missing ages with the average age?"
    kind: single
    options: ["df[\"age\"].fillna(df[\"age\"].mean())", "df.fill(\"age\", mean)", "df[\"age\"].mean().fillna()"]
    correct: [0]
    explain: "Calculate the mean (which ignores NaN) and pass it to fillna."
  - q: "What does forward fill (ffill) do?"
    kind: single
    options: ["Fills gaps with the next valid value", "Fills gaps with the previous valid value", "Fills with zeros"]
    correct: [1]
    explain: "ffill carries the last known value forward, useful for readings that stay the same until they change."
  - q: "Does `df[\"price\"].mean()` include NaN values?"
    kind: single
    options: ["Yes, so the result is NaN", "No, missing values are skipped"]
    correct: [1]
    explain: "Pandas statistics skip missing values by default (skipna=True)."
  - q: "Which statement about missing data is best practice?"
    kind: single
    options: ["Always fill with 0", "Always drop the rows", "Choose based on what the missing value means and how much data is missing"]
    correct: [2]
    explain: "Dropping or filling changes your results; the right choice depends on the data and the question."
---
Real datasets have gaps: a customer skipped a form field, a sensor was offline for an hour, a value was lost when two systems were combined. In Pandas, a missing value usually appears as **`NaN`** ("not a number"), or as `None` / `NaT` (missing date) depending on the column type. Missing values affect counts, averages and charts, so every analysis needs a deliberate decision about them. This page shows how to find them, and the main strategies for dealing with them: drop, fill or leave them and let calculations skip them.

The examples use this small table of student records:

```python
import numpy as np
import pandas as pd

students = pd.DataFrame({
    "name": ["Amina", "Bilal", "Chen", "Dara", "Eman"],
    "city": ["Lahore", None, "Karachi", "Lahore", None],
    "age": [24, 31, np.nan, 22, 28],
    "score": [88.0, np.nan, 95.0, np.nan, 70.0],
})
print(students)
```

```text
    name     city   age  score
0  Amina   Lahore  24.0   88.0
1  Bilal      NaN  31.0    NaN
2   Chen  Karachi   NaN   95.0
3   Dara   Lahore  22.0    NaN
4   Eman      NaN  28.0   70.0
```

## Finding missing values

`isna()` marks each missing cell as `True`; `notna()` does the opposite. Summing per column counts them:

```python
import numpy as np
import pandas as pd

students = pd.DataFrame({
    "name": ["Amina", "Bilal", "Chen", "Dara", "Eman"],
    "city": ["Lahore", None, "Karachi", "Lahore", None],
    "age": [24, 31, np.nan, 22, 28],
    "score": [88.0, np.nan, 95.0, np.nan, 70.0],
})
print(students.isna().sum())
print((students.isna().mean() * 100).round(0))
print(students[students["score"].isna()]["name"].tolist())
```

```text
name     0
city     2
age      1
score    2
dtype: int64
name      0.0
city     40.0
age      20.0
score    40.0
dtype: float64
['Bilal', 'Dara']
```

The second line gives the **percentage** missing per column, which guides the decision: 2% missing is a small problem, 60% missing may make a column useless.

## Calculations skip missing values

Pandas statistics ignore `NaN` by default, which is usually what you want:

```python
import numpy as np
import pandas as pd

scores = pd.Series([88.0, np.nan, 95.0, np.nan, 70.0])
print(scores.mean())
print(scores.count(), len(scores))
print(scores.sum())
```

```text
84.33333333333333
3 5
253.0
```

`count()` counts only present values, while `len()` counts all rows. Be aware that the average is now an average of three students, not five; whether that is fair depends on why the values are missing.

## Dropping missing values

`dropna()` removes rows with any missing value. Options control what "missing" means:

```python
import numpy as np
import pandas as pd

students = pd.DataFrame({
    "name": ["Amina", "Bilal", "Chen", "Dara", "Eman"],
    "city": ["Lahore", None, "Karachi", "Lahore", None],
    "age": [24, 31, np.nan, 22, 28],
    "score": [88.0, np.nan, 95.0, np.nan, 70.0],
})
print(students.dropna())
print(students.dropna(subset=["score"]))
print(students.dropna(thresh=3))
```

```text
    name    city   age  score
0  Amina  Lahore  24.0   88.0
    name     city   age  score
0  Amina   Lahore  24.0   88.0
2   Chen  Karachi   NaN   95.0
4   Eman      NaN  28.0   70.0
    name     city   age  score
0  Amina   Lahore  24.0   88.0
2   Chen  Karachi   NaN   95.0
3   Dara   Lahore  22.0    NaN
4   Eman      NaN  28.0   70.0
```

- With no options, any gap removes the row: here only Amina survives, which throws away most of the data.
- `subset=["score"]` only looks at the columns that matter for your question.
- `thresh=3` keeps rows with at least 3 present values.

`dropna(axis=1)` drops **columns** with missing values instead, which is useful for columns that are mostly empty.

## Filling with a constant

`fillna` replaces missing values. A dictionary sets a different fill value per column:

```python
import numpy as np
import pandas as pd

students = pd.DataFrame({
    "name": ["Amina", "Bilal", "Chen"],
    "city": ["Lahore", None, "Karachi"],
    "score": [88.0, np.nan, 95.0],
})
print(students.fillna({"city": "Unknown", "score": 0}))
```

```text
    name     city  score
0  Amina   Lahore   88.0
1  Bilal  Unknown    0.0
2   Chen  Karachi   95.0
```

Filling text with a label such as "Unknown" is often sensible: it keeps the rows and makes the gaps visible in group summaries. Filling **numbers** with 0, however, can badly distort averages: a missing score is not a score of zero.

## Filling with a statistic

A common choice for numbers is the mean or median of the column. The median is less affected by extreme values:

```python
import numpy as np
import pandas as pd

ages = pd.Series([24, 31, np.nan, 22, 28, np.nan, 65])
print(ages.fillna(ages.median()).tolist())
```

```text
[24.0, 31.0, 28.0, 22.0, 28.0, 28.0, 65.0]
```

Even better, fill with the statistic of a similar **group**, for example the median age of people in the same city, using `groupby().transform()`:

```python
import numpy as np
import pandas as pd

people = pd.DataFrame({
    "city": ["Lahore", "Lahore", "Lahore", "Karachi", "Karachi"],
    "age": [24, np.nan, 30, 40, np.nan],
})
people["age_filled"] = people["age"].fillna(people.groupby("city")["age"].transform("median"))
print(people)
```

```text
      city   age  age_filled
0   Lahore  24.0        24.0
1   Lahore   NaN        27.0
2   Lahore  30.0        30.0
3  Karachi  40.0        40.0
4  Karachi   NaN        40.0
```

Each missing age was filled with its own city's median. The grouping pages explain `transform` in detail.

## Forward fill, backward fill and interpolation

For data in time order, filling from neighbouring values usually makes more sense. `ffill` carries the last known value forward; `bfill` uses the next one; `interpolate` draws a straight line between known values:

```python
import numpy as np
import pandas as pd

readings = pd.Series(
    [20.0, np.nan, np.nan, 26.0, np.nan],
    index=["09:00", "10:00", "11:00", "12:00", "13:00"],
)
print(pd.DataFrame({
    "raw": readings,
    "ffill": readings.ffill(),
    "bfill": readings.bfill(),
    "interpolate": readings.interpolate(),
}))
```

```text
        raw  ffill  bfill  interpolate
09:00  20.0   20.0   20.0         20.0
10:00   NaN   20.0   26.0         22.0
11:00   NaN   20.0   26.0         24.0
12:00  26.0   26.0   26.0         26.0
13:00   NaN   26.0    NaN         26.0
```

Notice that the last value cannot be back-filled (there is nothing after it), and interpolation keeps the last known value at the end.

## Values that mean "missing" but are not NaN

Data often uses its own codes for missing values: empty strings, `"N/A"`, `"-"`, `0` or `-1`. Pandas does not know they are missing, so they distort results silently. Convert them to `NaN` first:

```python
import numpy as np
import pandas as pd

raw = pd.DataFrame({"city": ["Lahore", "", "N/A", "Karachi"], "age": [24, -1, 31, 0]})
clean = raw.replace({"city": {"": np.nan, "N/A": np.nan}, "age": {-1: np.nan, 0: np.nan}})
print(clean)
print(clean.isna().sum().to_dict())
```

```text
      city   age
0   Lahore  24.0
1      NaN   NaN
2      NaN  31.0
3  Karachi   NaN
{'city': 2, 'age': 2}
```

When reading files, `na_values` in `read_csv` does this at load time.

## Missing values in grouping and counting

By default, `groupby` and `value_counts` leave out rows whose key is missing. Use `dropna=False` to see them:

```python
import pandas as pd

df = pd.DataFrame({"city": ["Lahore", None, "Lahore", None], "units": [1, 2, 3, 4]})
print(df.groupby("city")["units"].sum())
print(df.groupby("city", dropna=False)["units"].sum())
```

```text
city
Lahore    4
Name: units, dtype: int64
city
Lahore    4
NaN       6
Name: units, dtype: int64
```

More than half of the units (6 of 10) belonged to unknown cities. Without `dropna=False`, a report would silently miss them.

## Choosing a strategy

| Situation | Reasonable choice |
|---|---|
| A few rows missing a value you need | drop those rows (`subset=`) |
| A text category is missing | fill with "Unknown" |
| A number is missing at random | fill with the median (overall or per group), or leave as NaN |
| Readings over time | forward fill or interpolate |
| A column is mostly empty | drop the column, or ask where the data went |

Whatever you choose, **record it**: a sentence in your report such as "8% of ages were missing and were filled with the city median" lets others judge your results.

## Common mistakes

- **Filling numbers with 0** without thinking, which drags averages down.
- **`dropna()` without `subset`**, which can delete most of your data.
- **Not converting missing codes** like `""`, `"N/A"` or `-1` to `NaN`.
- **Comparing with `== np.nan`**, which is always False. Use `isna()`.

## Summary

- Missing values appear as `NaN`, `None` or `NaT`; find them with `isna()` and count with `isna().sum()`.
- Statistics skip missing values; `count()` counts only present values.
- `dropna(subset=..., thresh=..., axis=...)` removes rows or columns.
- `fillna` fills with constants, statistics or per-group values (`groupby().transform`).
- `ffill`, `bfill` and `interpolate` fill ordered data from neighbours.
- Convert custom missing codes with `replace`, use `dropna=False` in groupby, and document your choice.
