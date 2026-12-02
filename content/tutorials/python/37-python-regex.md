---
title: Python regular expressions
summary: Find, check, extract and replace text patterns with the re module - digits, words, emails, dates and more.
chapter: Modules
minutes: 13
quiz:
  - q: "What does the pattern `\\d+` match?"
    kind: single
    options: ["One letter d", "One or more digits", "Any word", "A plus sign"]
    correct: [1]
    explain: "\\d is a digit and + means 'one or more'."
  - q: "What does `re.findall(r\"\\d+\", \"5 cats and 12 dogs\")` return?"
    kind: single
    options: ["['5', '12']", "[5, 12]", "'5'", "17"]
    correct: [0]
    explain: "findall returns every match as a string in a list."
  - q: "Why are regex patterns usually written as raw strings (r\"...\")?"
    kind: single
    options: ["They run faster", "Backslashes are kept as they are instead of being escape sequences", "Raw strings ignore case"]
    correct: [1]
    explain: "In r\"\\d\" the backslash reaches the regex engine unchanged."
  - q: "What is the difference between re.match and re.search?"
    kind: single
    options: ["None", "match only checks at the start of the text; search looks anywhere", "search returns a list"]
    correct: [1]
    explain: "re.match anchors at the beginning; re.search scans the whole string."
  - q: "In the pattern `(\\d{4})-(\\d{2})`, what do the brackets do?"
    kind: single
    options: ["Make the pattern optional", "Create groups you can extract separately", "Repeat the pattern"]
    correct: [1]
    explain: "Brackets capture groups: match.group(1) is the year, group(2) the month."
---
String methods such as `find` and `replace` work with exact text. But many real tasks are about **patterns**: "find every phone number", "check that this looks like an email", "pull the dates out of this log", "replace any run of spaces with one space". **Regular expressions** (regex for short) are a mini-language for describing text patterns, and Python's **re** module runs them. Regex can look cryptic at first, but a small set of building blocks covers most everyday needs. This page teaches those blocks one at a time.

## A first search

```python
import re

text = "Order 1042 shipped on 2026-12-01 to Lahore."
match = re.search(r"\d+", text)
print(match.group())
print(re.findall(r"\d+", text))
```

```text
1042
['1042', '2026', '12', '01']
```

- `\d` means "any digit".
- `+` means "one or more of the thing before it".
- `re.search` finds the **first** match; `re.findall` returns **all** matches as a list of strings.

The `r` before the quotes makes a **raw string**, in which backslashes are kept exactly as typed. Always write patterns as raw strings, or Python will treat sequences like `\d` and `\b` as its own escapes.

## The main building blocks

| Pattern | Matches |
|---|---|
| `.` | any character except a new line |
| `\d` / `\D` | a digit / a non-digit |
| `\w` / `\W` | a word character (letter, digit, `_`) / anything else |
| `\s` / `\S` | whitespace (space, tab, new line) / anything else |
| `[abc]` | one of a, b or c |
| `[a-z]` / `[0-9]` | a range of characters |
| `[^abc]` | any character **except** a, b, c |
| `^` / `$` | start / end of the text |
| `\b` | a word boundary |

### How many: quantifiers

| Pattern | Meaning |
|---|---|
| `*` | zero or more |
| `+` | one or more |
| `?` | zero or one (optional) |
| `{3}` | exactly 3 |
| `{2,4}` | between 2 and 4 |

```python
import re

print(re.findall(r"\b\w{5}\b", "Learn data with real practice"))
print(re.findall(r"colou?r", "color and colour"))
print(re.findall(r"[A-Z]\w+", "Amina met Bilal in Lahore"))
```

```text
['Learn']
['color', 'colour']
['Amina', 'Bilal', 'Lahore']
```

## Checking a whole value: fullmatch

To **validate** input, the whole string must match the pattern. `re.fullmatch` does that; it returns a match object or `None`:

```python
import re

for code in ["54000", "5400", "54A00", "540001"]:
    ok = re.fullmatch(r"\d{5}", code) is not None
    print(code, "valid" if ok else "invalid")
```

```text
54000 valid
5400 invalid
54A00 invalid
540001 invalid
```

`re.match` checks only at the **start** of the text, and `re.search` looks **anywhere**. For validation, `fullmatch` is almost always what you want.

## Groups: extracting parts

Brackets create **groups**. After a match, `group(1)`, `group(2)` and so on return the parts:

```python
import re

m = re.search(r"(\d{4})-(\d{2})-(\d{2})", "Due date: 2026-12-15, please.")
print(m.group(0))
year, month, day = m.groups()
print(year, month, day)
```

```text
2026-12-15
2026 12 15
```

Named groups, written `(?P<name>...)`, make longer patterns readable:

```python
import re

line = "2026-12-01 14:32:07 ERROR Payment failed for order 1042"
pattern = r"(?P<date>\S+) (?P<time>\S+) (?P<level>[A-Z]+) (?P<message>.*)"
m = re.match(pattern, line)
print(m.group("level"))
print(m.group("message"))
print(m.groupdict()["date"])
```

```text
ERROR
Payment failed for order 1042
2026-12-01
```

With groups, `findall` returns tuples of the groups:

```python
import re

text = "Amina: 88, Bilal: 72, Chen: 95"
pairs = re.findall(r"(\w+): (\d+)", text)
print(pairs)
scores = {name: int(score) for name, score in pairs}
print(scores)
```

```text
[('Amina', '88'), ('Bilal', '72'), ('Chen', '95')]
{'Amina': 88, 'Bilal': 72, 'Chen': 95}
```

## Replacing with sub

`re.sub(pattern, replacement, text)` replaces every match:

```python
import re

messy = "Too    many     spaces   here"
print(re.sub(r"\s+", " ", messy))

phone = "Call 0300-1234567 or 0321-7654321"
print(re.sub(r"\d{4}-\d{7}", "[hidden]", phone))
```

```text
Too many spaces here
Call [hidden] or [hidden]
```

The replacement can refer to groups with `\1`, `\2`:

```python
import re

us_dates = "Start 12/25/2026, end 01/05/2027"
print(re.sub(r"(\d{2})/(\d{2})/(\d{4})", r"\3-\1-\2", us_dates))
```

```text
Start 2026-12-25, end 2027-01-05
```

## Splitting with a pattern

`re.split` splits wherever the pattern matches, which handles several separators at once:

```python
import re

print(re.split(r"[,;\s]+", "python, sql;excel  pandas"))
```

```text
['python', 'sql', 'excel', 'pandas']
```

## Flags

Flags change how matching works. `re.IGNORECASE` ignores case; `re.MULTILINE` makes `^` and `$` work on each line:

```python
import re

print(re.findall(r"python", "Python, PYTHON and python", flags=re.IGNORECASE))
log = "OK start\nERR disk\nOK done\nERR network"
print(re.findall(r"^ERR (\w+)", log, flags=re.MULTILINE))
```

```text
['Python', 'PYTHON', 'python']
['disk', 'network']
```

## A practical example: a simple email check

Perfect email validation is famously complicated, but a simple pattern catches most typing mistakes:

```python
import re

EMAIL = re.compile(r"[\w.+-]+@[\w-]+(\.[\w-]+)+")
for address in ["amina@example.com", "bilal.k+news@mail.example.org", "chen@", "no spaces@x.com"]:
    print(address, bool(EMAIL.fullmatch(address)))
```

```text
amina@example.com True
bilal.k+news@mail.example.org True
chen@ False
no spaces@x.com False
```

`re.compile` creates a pattern object you can reuse; it is tidy and slightly faster when the same pattern is used many times.

## Greedy and lazy matching

Quantifiers are **greedy**: they match as much as they can. Add `?` to make them **lazy** (as little as possible):

```python
import re

html = "<b>bold</b> and <i>italic</i>"
print(re.findall(r"<.+>", html))
print(re.findall(r"<.+?>", html))
```

```text
['<b>bold</b> and <i>italic</i>']
['<b>', '</b>', '<i>', '</i>']
```

(For real HTML, use a proper parser rather than regex; this example just shows the difference.)

## When not to use regex

Regex is powerful but hard to read. If a string method does the job (`startswith`, `split`, `in`, `replace`), use it. Reach for regex when you need patterns, not exact text. And keep patterns small: several simple patterns with comments beat one enormous one.

## Common mistakes

- **Forgetting the `r` prefix**, so backslashes get swallowed by Python.
- **Using `search` or `match` to validate**, which accepts extra text; use `fullmatch`.
- **Forgetting to escape special characters.** To match a real dot, write `\.`; `.` matches anything.
- **Calling `.group()` on `None`.** Check that a match was found before using it.

## Summary

- `re.search` finds the first match, `re.findall` all matches, `re.fullmatch` checks a whole string.
- Building blocks: `\d \w \s . [ ] ^ $ \b`; quantifiers: `* + ? {n} {m,n}`.
- Brackets create groups; named groups `(?P<name>...)` improve readability.
- `re.sub` replaces (with `\1` for groups); `re.split` splits on a pattern.
- Use raw strings, flags such as `re.IGNORECASE`, and `re.compile` for reused patterns.
