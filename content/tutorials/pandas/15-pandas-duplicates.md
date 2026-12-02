---
title: Removing duplicates
summary: Find and remove duplicate rows, decide which copy to keep, deduplicate on key columns, and check that IDs are really unique.
chapter: Cleaning data
minutes: 9
quiz:
  - q: "What does `df.duplicated()` return?"
    kind: single
    options: ["The duplicate rows", "True or False for each row, marking repeats of an earlier row", "The number of duplicates"]
    correct: [1]
    explain: "duplicated() is a boolean mask; the first occurrence is False and later copies are True."
  - q: "What does `drop_duplicates(subset=[\"email\"])` do?"
    kind: single
    options: ["Removes the email column", "Keeps one row per email address", "Removes rows with missing emails"]
    correct: [1]
    explain: "subset decides which columns must match for rows to count as duplicates."
  - q: "How do you keep the most recent record for each customer?"
    kind: single
    options: ["Sort by date, then drop_duplicates(subset=\"customer\", keep=\"last\")", "drop_duplicates() only", "dropna()"]
    correct: [0]
    explain: "Sorting first makes \"last\" mean \"latest\"."
  - q: "What does `keep=False` do?"
    kind: single
    options: ["Keeps all rows", "Marks or removes every copy, including the first", "Keeps nothing at all"]
    correct: [1]
    explain: "With keep=False, all members of a duplicate group are flagged."
  - q: "Why might \"Lahore\" and \"lahore \" not be detected as duplicates?"
    kind: single
    options: ["Pandas ignores text", "They differ in case and spacing, so clean the text first", "Duplicates only work on numbers"]
    correct: [1]
    explain: "Normalise text (strip, lower) before checking for duplicates."
---
Duplicate rows creep into data all the time: a form submitted twice, the same file imported twice, records merged from two systems that both had the same customer. Duplicates inflate counts and totals, so a report might say you had 120 orders when there were really 100. Pandas makes duplicates easy to find and remove, but you still need to decide **what counts as a duplicate** and **which copy to keep**. This page covers both.

## Finding exact duplicates

`duplicated()` marks each row that is an exact copy of an **earlier** row:

```python
import pandas as pd

orders = pd.DataFrame({
    "order_id": [101, 102, 102, 103, 104, 104],
    "customer": ["Amina", "Bilal", "Bilal", "Chen", "Dara", "Dara"],
    "total": [45.0, 12.5, 12.5, 80.0, 30.0, 35.0],
})
print(orders.duplicated())
print(orders.duplicated().sum(), "exact duplicate rows")
print(orders[orders.duplicated(keep=False)])
```

```text
0    False
1    False
2     True
3    False
4    False
5    False
dtype: bool
1 exact duplicate rows
   order_id customer  total
1       102    Bilal   12.5
2       102    Bilal   12.5
```

- The first occurrence is `False`; only the repeats are `True`.
- `keep=False` marks **every** member of a duplicate group, which is the best way to look at them side by side.

Notice that the two Dara rows are **not** exact duplicates: their totals differ. Whether they are "the same order" is a question about your data, not about Pandas.

## Removing exact duplicates

```python
import pandas as pd

orders = pd.DataFrame({
    "order_id": [101, 102, 102, 103],
    "customer": ["Amina", "Bilal", "Bilal", "Chen"],
    "total": [45.0, 12.5, 12.5, 80.0],
})
clean = orders.drop_duplicates()
print(clean)
print(len(orders), "->", len(clean))
```

```text
   order_id customer  total
0       101    Amina   45.0
1       102    Bilal   12.5
3       103     Chen   80.0
4 -> 3
```

Add `ignore_index=True` to renumber the remaining rows.

## Duplicates on key columns

Often only some columns identify a record. An order ID should appear once, whatever the other columns say. `subset` limits the comparison to those columns:

```python
import pandas as pd

orders = pd.DataFrame({
    "order_id": [101, 102, 102, 103, 104, 104],
    "customer": ["Amina", "Bilal", "Bilal", "Chen", "Dara", "Dara"],
    "total": [45.0, 12.5, 12.5, 80.0, 30.0, 35.0],
})
print(orders.duplicated(subset=["order_id"]).sum())
print(orders.drop_duplicates(subset=["order_id"]))
```

```text
2
   order_id customer  total
0       101    Amina   45.0
1       102    Bilal   12.5
3       103     Chen   80.0
4       104     Dara   30.0
```

## Choosing which copy to keep

`keep="first"` (the default) keeps the earliest row; `keep="last"` keeps the latest. Combined with sorting, this answers questions such as "keep each customer's most recent address":

```python
import pandas as pd

updates = pd.DataFrame({
    "customer": ["Amina", "Bilal", "Amina", "Bilal", "Chen"],
    "city": ["Lahore", "Karachi", "Islamabad", "Karachi", "Multan"],
    "updated": pd.to_datetime(["2026-01-05", "2026-02-10", "2026-06-20", "2026-03-01", "2026-04-11"]),
})
latest = updates.sort_values("updated").drop_duplicates(subset="customer", keep="last")
print(latest.sort_values("customer"))
```

```text
  customer       city    updated
2    Amina  Islamabad 2026-06-20
3    Bilal    Karachi 2026-03-01
4     Chen     Multan 2026-04-11
```

Amina moved from Lahore to Islamabad, and only her newest record remains. The same idea with `keep="first"` after sorting by a score would keep the **best** result per person.

## Duplicates hiding behind messy text

Duplicates are not always exact. Extra spaces, different capital letters or punctuation make the same value look different. Clean the text first, then deduplicate:

```python
import pandas as pd

contacts = pd.DataFrame({
    "name": ["Amina Khan", "amina khan ", "Bilal Ahmed", "BILAL AHMED"],
    "email": ["Amina@Example.com", "amina@example.com", "bilal@example.com", "bilal@example.com "],
})
print(contacts.duplicated(subset=["email"]).sum())
contacts["email_key"] = contacts["email"].str.strip().str.lower()
print(contacts.duplicated(subset=["email_key"]).sum())
print(contacts.drop_duplicates(subset=["email_key"])[["name", "email"]])
```

```text
0
2
          name              email
0   Amina Khan  Amina@Example.com
2  Bilal Ahmed  bilal@example.com
```

Before cleaning, no duplicates were found; after normalising the emails, both pairs were caught.

## Counting duplicates per key

To see how often each key repeats, count with `value_counts` and keep the counts above 1:

```python
import pandas as pd

orders = pd.DataFrame({"order_id": [101, 102, 102, 103, 104, 104, 104]})
counts = orders["order_id"].value_counts()
print(counts[counts > 1])
```

```text
order_id
104    3
102    2
Name: count, dtype: int64
```

## Checking that a key is unique

After cleaning, confirm that a column really identifies each row. This catches problems before a merge multiplies rows unexpectedly:

```python
import pandas as pd

customers = pd.DataFrame({"customer_id": [1, 2, 3, 3], "name": ["A", "B", "C", "C2"]})
print(customers["customer_id"].is_unique)
customers = customers.drop_duplicates(subset="customer_id")
assert customers["customer_id"].is_unique
print("customer_id is unique:", customers["customer_id"].is_unique)
```

```text
False
customer_id is unique: True
```

An `assert` like this, placed in a data-cleaning script, stops the script early with a clear message if a later data file breaks the rule.

## Duplicate columns and values within a column

`duplicated` also works on a single Series, and `nunique` compares the number of distinct values with the length:

```python
import pandas as pd

codes = pd.Series(["A1", "B2", "A1", "C3"])
print(codes.duplicated().tolist())
print(codes.nunique(), "distinct out of", len(codes))
print(codes.drop_duplicates().tolist())
```

```text
[False, False, True, False]
3 distinct out of 4
['A1', 'B2', 'C3']
```

## Common mistakes

- **Removing rows that only look similar**, such as two real orders with the same amount on the same day. Deduplicate on a true identifier when one exists.
- **Forgetting to sort before `keep="last"`**, so "last" means "last in the file" rather than "most recent".
- **Not cleaning text first**, so case and spaces hide duplicates.
- **Checking for duplicates after merging** instead of before: duplicate keys make a merge multiply rows.

## Summary

- `duplicated()` marks repeats; `keep=False` shows every copy; `.sum()` counts them.
- `drop_duplicates()` removes them; `subset=` chooses the key columns.
- `keep="first"` or `"last"`, after sorting, decides which copy survives.
- Normalise text (strip, lower) before deduplicating.
- `value_counts` shows repeated keys; `is_unique` (with `assert`) guards key columns.
