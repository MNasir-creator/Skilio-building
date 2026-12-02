---
title: Sorting and ranking
summary: Order rows with sort_values and sort_index, sort by several columns, handle missing values, rank results and find top items per group.
chapter: Exploring data
minutes: 9
quiz:
  - q: "How do you sort a DataFrame by the total column, largest first?"
    kind: single
    options: ["df.sort(\"total\")", "df.sort_values(\"total\", ascending=False)", "df.order_by(\"total\")"]
    correct: [1]
    explain: "sort_values sorts by column values; ascending=False puts the largest first."
  - q: "Does sort_values change the original DataFrame?"
    kind: single
    options: ["Yes, always", "No, it returns a sorted copy; assign it to keep the result"]
    correct: [1]
    explain: "Write df = df.sort_values(...) to keep the new order."
  - q: "How do you sort by city A-Z, then by total largest first?"
    kind: single
    options: ["sort_values([\"city\", \"total\"], ascending=[True, False])", "sort_values(\"city\").sort_values(\"total\")", "sort_values(\"city\", \"total\")"]
    correct: [0]
    explain: "Pass a list of columns and a matching list of directions."
  - q: "Where do missing values go by default when sorting?"
    kind: single
    options: ["First", "Last", "They are removed"]
    correct: [1]
    explain: "na_position=\"last\" is the default; use na_position=\"first\" to change it."
  - q: "What does `rank(ascending=False)` give the largest value?"
    kind: single
    options: ["0", "1", "The number of rows"]
    correct: [1]
    explain: "With ascending=False, the largest value gets rank 1."
---
Sorting answers some of the most common questions in analysis: which products sold best, which customers spent least, which days were hottest. It also makes tables easier for people to read. Pandas sorts by column values with `sort_values` and by row labels with `sort_index`, and it can rank values for leaderboards. This page shows how, including sorting by several columns at once and finding the top items within each group.

## Sorting by one column

```python
import pandas as pd

df = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Multan", "Quetta", "Lahore"],
    "product": ["pen", "book", "pen", "bag", "book"],
    "total": [15.0, 36.0, 12.0, 25.0, 60.0],
})
print(df.sort_values("total"))
print(df.sort_values("total", ascending=False))
```

```text
      city product  total
2   Multan     pen   12.0
0   Lahore     pen   15.0
3   Quetta     bag   25.0
1  Karachi    book   36.0
4   Lahore    book   60.0
      city product  total
4   Lahore    book   60.0
1  Karachi    book   36.0
3   Quetta     bag   25.0
0   Lahore     pen   15.0
2   Multan     pen   12.0
```

The index labels travel with their rows, so you can always see where a row came from. Add `ignore_index=True` to renumber the result 0, 1, 2, ...

`sort_values` returns a **new** DataFrame. To keep the order, assign the result: `df = df.sort_values("total")`.

## Sorting by several columns

Pass a list of columns. Rows are sorted by the first column, and ties are broken by the next one. A matching list for `ascending` sets each direction:

```python
import pandas as pd

df = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Multan", "Karachi", "Lahore"],
    "product": ["pen", "book", "pen", "bag", "book"],
    "total": [15.0, 36.0, 12.0, 25.0, 60.0],
})
print(df.sort_values(["city", "total"], ascending=[True, False], ignore_index=True))
```

```text
      city product  total
0  Karachi    book   36.0
1  Karachi     bag   25.0
2   Lahore    book   60.0
3   Lahore     pen   15.0
4   Multan     pen   12.0
```

Cities are A to Z, and within each city the biggest total comes first.

## Text sorting and custom keys

Text sorts by character codes, so capital letters come before lower-case ones. The `key` argument applies a function to the column before comparing, just like `key=` in Python's `sorted`:

```python
import pandas as pd

df = pd.DataFrame({"name": ["zara", "Ali", "bilal", "Chen"]})
print(df.sort_values("name")["name"].tolist())
print(df.sort_values("name", key=lambda s: s.str.lower())["name"].tolist())
```

```text
['Ali', 'Chen', 'bilal', 'zara']
['Ali', 'bilal', 'Chen', 'zara']
```

For a custom order that is not alphabetical (sizes S, M, L, XL; or days of the week), make the column **categorical** with the order you want:

```python
import pandas as pd

df = pd.DataFrame({"size": ["L", "S", "XL", "M", "S"], "sold": [5, 9, 2, 7, 3]})
df["size"] = pd.Categorical(df["size"], categories=["S", "M", "L", "XL"], ordered=True)
print(df.sort_values("size"))
```

```text
  size  sold
1    S     9
4    S     3
3    M     7
0    L     5
2   XL     2
```

## Missing values

Missing values go **last** by default, whichever direction you sort. `na_position="first"` brings them to the top, which is handy when you want to inspect them:

```python
import pandas as pd

df = pd.DataFrame({"student": ["Amina", "Bilal", "Chen"], "score": [88, None, 95]})
print(df.sort_values("score", ascending=False))
print(df.sort_values("score", na_position="first"))
```

```text
  student  score
2    Chen   95.0
0   Amina   88.0
1   Bilal    NaN
  student  score
1   Bilal    NaN
0   Amina   88.0
2    Chen   95.0
```

## Sorting by the index

`sort_index` orders rows by their labels, which is common after grouping or when the index is a date:

```python
import pandas as pd

temps = pd.Series({"2026-12-03": 19, "2026-12-01": 22, "2026-12-02": 24})
print(temps.sort_index())
```

```text
2026-12-01    22
2026-12-02    24
2026-12-03    19
dtype: int64
```

`sort_index(axis=1)` sorts the **columns** by name instead.

## Ranking

`rank` gives each value its position in the order, which is perfect for leaderboards. The `method` decides what happens with ties:

```python
import pandas as pd

scores = pd.DataFrame({
    "student": ["Amina", "Bilal", "Chen", "Dara", "Eman"],
    "score": [88, 95, 88, 70, 95],
})
scores["rank_min"] = scores["score"].rank(ascending=False, method="min").astype(int)
scores["rank_dense"] = scores["score"].rank(ascending=False, method="dense").astype(int)
print(scores.sort_values("rank_min"))
```

```text
  student  score  rank_min  rank_dense
1   Bilal     95         1           1
4    Eman     95         1           1
2    Chen     88         3           2
0   Amina     88         3           2
3    Dara     70         5           3
```

- `method="min"`: tied values share the best rank, and the next rank is skipped (1, 1, 3), like sports results.
- `method="dense"`: ties share a rank and no numbers are skipped (1, 1, 2).

`rank(pct=True)` gives percentile ranks between 0 and 1.

## Top items per group

Combining sorting with grouping finds "the best item in each category". Sort first, then take the first rows of each group:

```python
import pandas as pd

df = pd.DataFrame({
    "city": ["Lahore", "Karachi", "Lahore", "Karachi", "Lahore", "Multan"],
    "product": ["pen", "book", "book", "bag", "bag", "pen"],
    "total": [15.0, 36.0, 60.0, 25.0, 50.0, 12.0],
})
best = df.sort_values("total", ascending=False).groupby("city").head(1)
print(best.sort_values("city"))
top2 = df.sort_values("total", ascending=False).groupby("city").head(2)
print(top2.sort_values(["city", "total"], ascending=[True, False]))
```

```text
      city product  total
1  Karachi    book   36.0
2   Lahore    book   60.0
5   Multan     pen   12.0
      city product  total
1  Karachi    book   36.0
3  Karachi     bag   25.0
2   Lahore    book   60.0
4   Lahore     bag   50.0
5   Multan     pen   12.0
```

Grouping has its own page later; this pattern is worth remembering as it comes up constantly.

## Common mistakes

- **Not assigning the result**, then wondering why the order did not change.
- **Sorting by several columns** with separate `sort_values` calls in a row: the second sort undoes the first. Use one call with a list.
- **Alphabetical sorting of sizes or weekdays.** Use an ordered `Categorical`.
- **Expecting `rank` to return integers.** It returns floats; use `astype(int)` when there are no gaps.

## Summary

- `sort_values(col, ascending=...)` sorts by values; pass lists for several columns and directions.
- Sorting returns a new DataFrame; `ignore_index=True` renumbers the rows.
- `key=` customises comparisons; ordered categoricals give custom orders.
- Missing values go last unless `na_position="first"`.
- `sort_index` sorts by labels; `rank` builds leaderboards; sort plus `groupby().head(n)` gives top items per group.
