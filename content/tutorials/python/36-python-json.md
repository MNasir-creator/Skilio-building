---
title: Python JSON
summary: Read and write JSON, the data format of the web - convert between JSON text and Python dictionaries and lists, and work with nested API data.
chapter: Modules
minutes: 11
quiz:
  - q: "Which Python type does a JSON object `{...}` become?"
    kind: single
    options: ["list", "dict", "tuple", "str"]
    correct: [1]
    explain: "JSON objects map to dictionaries; JSON arrays map to lists."
  - q: "What does `json.loads(text)` do?"
    kind: single
    options: ["Loads a file from disk", "Turns JSON text into Python objects", "Turns Python objects into JSON text"]
    correct: [1]
    explain: "loads = load from a string. dumps does the reverse."
  - q: "How does JSON write the Python value None?"
    kind: single
    options: ["None", "null", "\"\"", "undefined"]
    correct: [1]
    explain: "JSON uses null; True and False become true and false."
  - q: "What does `indent=2` do in json.dumps?"
    kind: single
    options: ["Rounds numbers to 2 places", "Pretty-prints the JSON with 2 spaces per level", "Limits nesting to 2 levels"]
    correct: [1]
    explain: "indent makes the JSON readable for humans."
  - q: "Which of these cannot be saved with json.dumps without extra work?"
    kind: single
    options: ["A dict of strings", "A list of numbers", "A datetime object", "True"]
    correct: [2]
    explain: "JSON has no date type; convert datetimes to text (for example ISO format) first."
---
**JSON** (JavaScript Object Notation) is the most common way to send structured data between programs. When a website loads your profile, when an app talks to a server, when a service sends you weather data or exchange rates, the data almost always travels as JSON. It is plain text, easy for humans to read, and it maps almost perfectly onto Python's dictionaries and lists. The built-in **json** module converts between the two in one line each way.

## What JSON looks like

JSON looks very like a Python dictionary:

```text
{
  "name": "Amina",
  "age": 24,
  "verified": true,
  "skills": ["python", "sql"],
  "manager": null
}
```

The differences from Python are small but important:

| JSON | Python |
|---|---|
| object `{ }` | `dict` |
| array `[ ]` | `list` |
| string `"..."` (double quotes only) | `str` |
| number | `int` or `float` |
| `true` / `false` | `True` / `False` |
| `null` | `None` |

## From JSON text to Python: loads

`json.loads()` ("load string") parses JSON text and returns Python objects:

```python
import json

text = '{"name": "Amina", "age": 24, "verified": true, "skills": ["python", "sql"], "manager": null}'
data = json.loads(text)
print(type(data))
print(data["name"], data["age"])
print(data["verified"], data["manager"])
print(data["skills"][0])
```

```text
<class 'dict'>
Amina 24
True None
python
```

After `loads`, you work with normal dictionaries and lists, using everything you already know.

## From Python to JSON text: dumps

`json.dumps()` ("dump string") turns Python objects into JSON text:

```python
import json

order = {"id": 1042, "paid": True, "items": ["pen", "book"], "coupon": None, "total": 13.5}
text = json.dumps(order)
print(text)
print(type(text))
```

```text
{"id": 1042, "paid": true, "items": ["pen", "book"], "coupon": null, "total": 13.5}
<class 'str'>
```

Notice how `True` became `true` and `None` became `null`.

### Pretty printing

`indent` makes JSON readable, and `sort_keys` puts keys in alphabetical order, which is helpful when comparing files:

```python
import json

profile = {"name": "Chen", "level": 7, "courses": ["Python", "NumPy"]}
print(json.dumps(profile, indent=2, sort_keys=True))
```

```text
{
  "courses": [
    "Python",
    "NumPy"
  ],
  "level": 7,
  "name": "Chen"
}
```

### Non-English text

By default, `dumps` escapes non-ASCII characters. Pass `ensure_ascii=False` to keep them readable:

```python
import json

city = {"city": "Zürich", "greeting": "سلام"}
print(json.dumps(city))
print(json.dumps(city, ensure_ascii=False))
```

```text
{"city": "Z\u00fcrich", "greeting": "\u0633\u0644\u0627\u0645"}
{"city": "Zürich", "greeting": "سلام"}
```

Both versions mean exactly the same thing to a JSON reader.

## Reading and writing JSON files

For files, use `json.dump()` and `json.load()` (no "s"), which work with an open file instead of a string. Files are covered on their own page; here is the pattern:

```python
import json

settings = {"theme": "dark", "language": "en", "daily_goal": 3}
with open("settings.json", "w", encoding="utf-8") as f:
    json.dump(settings, f, indent=2)

with open("settings.json", encoding="utf-8") as f:
    loaded = json.load(f)
print(loaded == settings)
print(loaded["daily_goal"])
```

```text
True
3
```

Saving settings, caches and small datasets as JSON files is very common, because any language and many tools can read them.

## Working with nested API data

Data from web APIs is often deeply nested: dictionaries inside lists inside dictionaries. Read it one level at a time:

```python
import json

response = """
{
  "city": "Lahore",
  "days": [
    {"date": "2026-12-01", "temp": {"min": 9, "max": 22}, "rain": false},
    {"date": "2026-12-02", "temp": {"min": 11, "max": 24}, "rain": true},
    {"date": "2026-12-03", "temp": {"min": 8, "max": 19}, "rain": false}
  ]
}
"""
weather = json.loads(response)
for day in weather["days"]:
    umbrella = "take an umbrella" if day["rain"] else "dry"
    print(f"{day['date']}: {day['temp']['min']}-{day['temp']['max']}°C, {umbrella}")
warmest = max(weather["days"], key=lambda d: d["temp"]["max"])
print("Warmest:", warmest["date"])
```

```text
2026-12-01: 9-22°C, dry
2026-12-02: 11-24°C, take an umbrella
2026-12-03: 8-19°C, dry
Warmest: 2026-12-02
```

When a key might be missing in real-world data, use `.get()` with a default instead of `[]`, so one incomplete record does not crash your program.

## What JSON cannot store

JSON has no types for dates, sets, tuples or your own classes. `dumps` raises an error for them:

```python-error
import json
from datetime import date
json.dumps({"day": date(2026, 12, 1)})
# TypeError: Object of type date is not JSON serializable
```

Convert such values first. Dates are usually stored as ISO text:

```python
import json
from datetime import date

event = {"title": "Hackathon", "day": date(2026, 12, 1).isoformat(), "tags": sorted({"ai", "data"})}
print(json.dumps(event))
```

```text
{"title": "Hackathon", "day": "2026-12-01", "tags": ["ai", "data"]}
```

Tuples are saved as JSON arrays and come back as lists. JSON object keys are always strings, so integer keys come back as strings too:

```python
import json

print(json.loads(json.dumps({"point": (3, 4), 1: "one"})))
```

```text
{'point': [3, 4], '1': 'one'}
```

## Handling bad JSON

Text from outside your program may not be valid JSON. `loads` then raises `json.JSONDecodeError`, which you can catch:

```python
import json

for raw in ['{"ok": true}', "{'single': 'quotes'}", ""]:
    try:
        print(json.loads(raw))
    except json.JSONDecodeError as error:
        print("Invalid JSON:", error.msg)
```

```text
{'ok': True}
Invalid JSON: Expecting property name enclosed in double quotes
Invalid JSON: Expecting value
```

The second example is a classic mistake: JSON requires **double** quotes.

## Common mistakes

- **Mixing up `loads`/`dumps` (strings) with `load`/`dump` (files).**
- **Writing JSON by hand with single quotes** or Python's `True`/`None`. Let `json.dumps` produce it.
- **Trying to save dates, sets or objects directly.** Convert them to strings, lists or dictionaries first.
- **Assuming integer keys survive a round trip.** JSON keys are always strings.

## Summary

- JSON is the web's text format for structured data; objects become dicts, arrays become lists.
- `json.loads(text)` parses JSON; `json.dumps(obj)` creates JSON text.
- `indent`, `sort_keys` and `ensure_ascii=False` make output readable.
- `json.load(f)` and `json.dump(obj, f)` read and write files.
- Convert dates and other special types before saving; catch `json.JSONDecodeError` for bad input.
