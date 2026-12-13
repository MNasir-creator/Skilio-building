## What the problem asks

Real data often has gaps. A simple and common fix is **mean imputation**: replace every missing value with the average of the known values.

## How Pandas represents "missing"

Missing numbers are stored as `NaN` ("not a number"). Most Pandas functions **skip** `NaN` automatically:

- `out["score"].mean()` averages only the present scores.
- If **no** score is present, the mean itself is `NaN`, so check it with `pd.isna(mean)`.

## The tools

- `results.copy()`: work on a copy so the caller's DataFrame stays unchanged.
- `Series.fillna(value)`: returns the column with every `NaN` replaced by `value`.

## Walk through an example

Present scores: 80 and 91 → mean 85.5. Bilal and Dana get 85.5; Ana and Chen keep their scores.

## Common mistakes

- Including missing values as 0 in the average (`(80 + 0 + 91 + 0) / 4` is wrong).
- Changing the input DataFrame (`inplace=True` on the original).
- Checking `mean == float("nan")`: `NaN` is never equal to anything, even itself. Use `pd.isna`.

## Full solution

```python
import pandas as pd


def fill_scores(results):
    out = results.copy()
    mean = out["score"].mean()
    fill = 0 if pd.isna(mean) else round(mean, 2)
    out["score"] = out["score"].fillna(fill)
    return out[["student", "score"]].reset_index(drop=True)
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(n) for the copy.
