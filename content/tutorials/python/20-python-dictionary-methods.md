---
title: Python dictionary methods and patterns
summary: update, setdefault, dictionary comprehensions, sorting by value, merging, and grouping data into dictionaries.
chapter: Collections
minutes: 12
quiz:
  - q: "What does `a | b` do with two dictionaries (Python 3.9+)?"
    kind: single
    options: ["Finds common keys", "Merges them; b's values win for shared keys", "Raises a TypeError"]
    correct: [1]
    explain: "The | operator merges dictionaries; values from the right-hand dictionary replace equal keys."
  - q: "What does `d.setdefault(\"k\", [])` do when \"k\" is missing?"
    kind: single
    options: ["Raises KeyError", "Adds \"k\" with [] and returns that list", "Returns None and changes nothing"]
    correct: [1]
    explain: "setdefault inserts the default when the key is missing and returns the stored value."
  - q: "How do you sort a dictionary's items by value, largest first?"
    kind: single
    options: ["sorted(d)", "sorted(d.items(), key=lambda kv: kv[1], reverse=True)", "d.sort()"]
    correct: [1]
    explain: "Sort the (key, value) pairs using the value as the key; dictionaries have no sort() method."
  - q: "What is `{k: v for k, v in [(\"a\", 1), (\"b\", 2)]}`?"
    kind: single
    options: ["{\"a\": 1, \"b\": 2}", "[(\"a\", 1), (\"b\", 2)]", "{\"a\", \"b\"}"]
    correct: [0]
    explain: "A dictionary comprehension builds a dict from key: value expressions."
  - q: "Which tool from the collections module counts items for you?"
    kind: single
    options: ["Counter", "Tally", "Count", "Histogram"]
    correct: [0]
    explain: "collections.Counter counts how many times each item appears."
---
You can already create dictionaries, read values and loop over them. Real programs need a few more moves: merging two dictionaries, filling in defaults, turning a list into a lookup table, sorting a dictionary by its values and grouping records by a field. This page collects these patterns. They appear constantly in data work, in web code and in interview questions, so they are worth practising until they feel natural.

## The main methods at a glance

| Method | What it does |
|---|---|
| `get(k, default)` | value for `k`, or `default` |
| `keys()`, `values()`, `items()` | views of keys, values, pairs |
| `update(other)` | add or overwrite entries from another dict |
| `setdefault(k, default)` | get `k`, inserting `default` if missing |
| `pop(k, default)` | remove `k` and return its value |
| `popitem()` | remove and return the last added pair |
| `copy()` | shallow copy |
| `clear()` | remove everything |
| `dict.fromkeys(keys, value)` | new dict with the given keys |

## Merging dictionaries

`update()` copies entries from another dictionary into this one. Keys that already exist are overwritten:

```python
defaults = {"theme": "light", "language": "en", "notifications": True}
user_choices = {"theme": "dark"}
settings = defaults.copy()
settings.update(user_choices)
print(settings)
```

```text
{'theme': 'dark', 'language': 'en', 'notifications': True}
```

Python 3.9 added the merge operator `|`, which creates a new dictionary, and `|=`, which updates in place. The right-hand side wins when keys clash:

```python
defaults = {"theme": "light", "language": "en"}
user_choices = {"theme": "dark", "font": "large"}
print(defaults | user_choices)
```

```text
{'theme': 'dark', 'language': 'en', 'font': 'large'}
```

This "defaults, then user choices" pattern is how many programs handle settings.

## Filling in defaults with setdefault

`setdefault(key, default)` returns the value for `key`; if the key is missing, it first inserts `default`. It is handy for building a dictionary of lists:

```python
enrolments = [("Python", "Amina"), ("Pandas", "Bilal"), ("Python", "Chen")]
by_course = {}
for course, student in enrolments:
    by_course.setdefault(course, []).append(student)
print(by_course)
```

```text
{'Python': ['Amina', 'Chen'], 'Pandas': ['Bilal']}
```

## Grouping with defaultdict

The `collections` module has `defaultdict`, which creates a default value automatically for any missing key. It makes grouping even shorter:

```python
from collections import defaultdict

sales = [("north", 120), ("south", 80), ("north", 50), ("east", 30)]
totals = defaultdict(int)       # missing keys start at 0
for region, amount in sales:
    totals[region] += amount
print(dict(totals))
```

```text
{'north': 170, 'south': 80, 'east': 30}
```

`defaultdict(list)` starts missing keys with an empty list, `defaultdict(int)` with 0.

## Counting with Counter

Counting is so common that `collections.Counter` does it for you, and adds useful extras such as `most_common()`:

```python
from collections import Counter

answers = ["b", "a", "b", "c", "b", "a"]
counts = Counter(answers)
print(counts)
print(counts["b"])
print(counts.most_common(2))
```

```text
Counter({'b': 3, 'a': 2, 'c': 1})
3
[('b', 3), ('a', 2)]
```

## Dictionary comprehensions

Like list comprehensions, but with `key: value` in curly braces:

```python
prices = {"apple": 1.2, "bread": 2.5, "milk": 0.99}
with_tax = {item: round(p * 1.1, 2) for item, p in prices.items()}
print(with_tax)
cheap = {item: p for item, p in prices.items() if p < 2}
print(cheap)
```

```text
{'apple': 1.32, 'bread': 2.75, 'milk': 1.09}
{'apple': 1.2, 'milk': 0.99}
```

A comprehension is also a quick way to **invert** a dictionary (swap keys and values), as long as the values are unique:

```python
codes = {"PK": "Pakistan", "IN": "India", "BD": "Bangladesh"}
by_name = {name: code for code, name in codes.items()}
print(by_name["India"])
```

```text
IN
```

## Building a dictionary from two lists

`zip()` pairs up items from two lists, and `dict()` turns the pairs into a dictionary:

```python
names = ["Amina", "Bilal", "Chen"]
scores = [88, 72, 95]
results = dict(zip(names, scores))
print(results)
```

```text
{'Amina': 88, 'Bilal': 72, 'Chen': 95}
```

## Sorting by key or by value

Dictionaries have no `sort()` method, but `sorted()` works on their items. Sorting by key:

```python
results = {"Chen": 95, "Amina": 88, "Bilal": 72}
for name in sorted(results):
    print(name, results[name])
```

```text
Amina 88
Bilal 72
Chen 95
```

Sorting by value, largest first, using a `key` function:

```python
results = {"Chen": 95, "Amina": 88, "Bilal": 72}
ranking = sorted(results.items(), key=lambda pair: pair[1], reverse=True)
for place, (name, score) in enumerate(ranking, start=1):
    print(place, name, score)
```

```text
1 Chen 95
2 Amina 88
3 Bilal 72
```

To get a sorted dictionary back, pass the sorted pairs to `dict()`: `dict(ranking)`.

## Finding the key with the largest value

```python
results = {"Chen": 95, "Amina": 88, "Bilal": 72}
top = max(results, key=results.get)
print(top)
```

```text
Chen
```

`max` loops over the keys and uses `results.get` to compare their values.

## Building a lookup table

Turning a list of records into a dictionary keyed by ID makes later lookups instant:

```python
products = [
    {"sku": "A1", "name": "Pen", "price": 1.5},
    {"sku": "B2", "name": "Book", "price": 12.0},
]
by_sku = {p["sku"]: p for p in products}
print(by_sku["B2"]["name"])
```

```text
Book
```

## Views update automatically

`keys()`, `values()` and `items()` return **views**, which always reflect the current dictionary:

```python
stock = {"pens": 10}
keys = stock.keys()
stock["books"] = 4
print(list(keys))
```

```text
['pens', 'books']
```

## Common mistakes

- **Forgetting that `update` and `|` overwrite** existing keys with the new values.
- **Calling `.sort()` on a dictionary.** Use `sorted(d.items(), key=...)`.
- **Inverting a dictionary with repeated values.** Later keys overwrite earlier ones, so information is lost.
- **Changing a dictionary while looping over its view.** Loop over `list(d.items())` if you need to change it.

## Summary

- Merge with `update()` or `|`; the right-hand side wins on shared keys.
- `setdefault`, `defaultdict` and `Counter` make grouping and counting short.
- Dictionary comprehensions transform, filter and invert dictionaries.
- `dict(zip(keys, values))` builds a dictionary from two lists.
- Sort with `sorted(d)` (by key) or `sorted(d.items(), key=lambda kv: kv[1])` (by value).
- A dictionary keyed by ID turns slow searches into instant lookups.
