---
title: Python string methods
summary: Clean, search, split, join and replace text with the most useful built-in string methods.
chapter: Strings
minutes: 14
quiz:
  - q: "What is `\"  hello  \".strip()`?"
    kind: single
    options: ["\"hello\"", "\"  hello\"", "\"hello  \"", "\"  hello  \""]
    correct: [0]
    explain: "strip() removes spaces (and other whitespace) from both ends."
  - q: "What is `\"a,b,c\".split(\",\")`?"
    kind: single
    options: ["\"abc\"", "[\"a\", \"b\", \"c\"]", "(\"a\", \"b\", \"c\")", "[\"a,b,c\"]"]
    correct: [1]
    explain: "split() breaks the text at each separator and returns a list of the pieces."
  - q: "What is `\"-\".join([\"2026\", \"12\", \"01\"])`?"
    kind: single
    options: ["\"2026-12-01\"", "\"-2026-12-01\"", "[\"2026\", \"12\", \"01\"]"]
    correct: [0]
    explain: "join() puts the separator between the items of the list."
  - q: "After `name = \"ali\"` and `name.upper()`, what is `name`?"
    kind: single
    options: ["\"ALI\"", "\"ali\"", "\"Ali\""]
    correct: [1]
    explain: "String methods return a new string. name is unchanged unless you assign: name = name.upper()."
  - q: "What does `\"banana\".find(\"x\")` return?"
    kind: single
    options: ["0", "None", "-1", "ValueError"]
    correct: [2]
    explain: "find() returns -1 when the text is not found (index() would raise an error instead)."
---
A **method** is a function that belongs to a value. You call it with a dot: `text.upper()`. Strings come with dozens of methods for the jobs you meet every day: tidying up user input, searching for words, splitting lines of data into fields and building neat output. This page covers the methods professionals use most. Remember one rule throughout: strings are immutable, so every method **returns a new string** and leaves the original as it was.

## Changing case

```python
title = "learn Python the practical way"
print(title.upper())
print(title.lower())
print(title.title())
print(title.capitalize())
print("Hello World".swapcase())
```

```text
LEARN PYTHON THE PRACTICAL WAY
learn python the practical way
Learn Python The Practical Way
Learn python the practical way
hELLO wORLD
```

`lower()` is the standard way to compare text without caring about capitals:

```python
answer = "YES"
print(answer.lower() == "yes")
```

```text
True
```

Because methods return new strings, you must assign the result if you want to keep it:

```python
name = "zara"
name.upper()          # result thrown away
print(name)
name = name.upper()   # result kept
print(name)
```

```text
zara
ZARA
```

## Removing spaces with strip()

Text from forms and files often has extra spaces or line breaks at the ends. `strip()` removes whitespace from both ends; `lstrip()` and `rstrip()` remove it from the left or right only:

```python
raw = "   learner@example.com \n"
print(repr(raw.strip()))
print(repr(raw.lstrip()))
print(repr(raw.rstrip()))
```

```text
'learner@example.com'
'learner@example.com \n'
'   learner@example.com'
```

You can also pass the characters to remove:

```python
print("***SALE***".strip("*"))
print("0042".lstrip("0"))
```

```text
SALE
42
```

## Searching

```python
text = "Python is fun and Python is useful"
print(text.count("Python"))
print(text.find("fun"))
print(text.find("Java"))
print(text.startswith("Python"))
print(text.endswith("useful"))
```

```text
2
10
-1
True
True
```

- `count()` counts non-overlapping occurrences.
- `find()` returns the index of the first match, or `-1` if there is none.
- `index()` is like `find()` but raises a `ValueError` when nothing is found.
- `startswith()` and `endswith()` check the beginning and end; both accept a tuple of options.

```python
filename = "report.PDF"
print(filename.lower().endswith((".pdf", ".docx")))
```

```text
True
```

## Replacing text

`replace(old, new)` swaps every occurrence. An optional third argument limits how many are replaced:

```python
sentence = "I like cats. Cats are great."
print(sentence.replace("cats", "dogs"))
print(sentence.replace("a", "@", 2))
print("2026/12/01".replace("/", "-"))
```

```text
I like dogs. Cats are great.
I like c@ts. C@ts are great.
2026-12-01
```

Note that `replace` is case-sensitive: `"Cats"` with a capital C was not replaced in the first line.

## Splitting text into a list

`split()` breaks a string into a **list** of pieces. With no argument it splits on any run of whitespace, which is perfect for words:

```python
sentence = "  practice   makes progress "
words = sentence.split()
print(words)
print(len(words))
```

```text
['practice', 'makes', 'progress']
3
```

Give a separator to split data such as comma-separated values:

```python
row = "Ali,29,Lahore,Data analyst"
fields = row.split(",")
print(fields)
name, age, city, job = fields
print(name, "works as a", job)
```

```text
['Ali', '29', 'Lahore', 'Data analyst']
Ali works as a Data analyst
```

`splitlines()` splits text into lines, and `maxsplit` limits the number of splits:

```python
log = "INFO start\nWARN low disk\nINFO done"
for line in log.splitlines():
    level, message = line.split(" ", maxsplit=1)
    print(level, "|", message)
```

```text
INFO | start
WARN | low disk
INFO | done
```

## Joining a list into text

`join()` is the opposite of `split()`. It is called on the **separator** and takes a list of strings:

```python
words = ["learn", "build", "get hired"]
print(", ".join(words))
print(" -> ".join(words))
print("".join(["a", "b", "c"]))
```

```text
learn, build, get hired
learn -> build -> get hired
abc
```

All items must be strings. To join numbers, convert them first: `", ".join(str(n) for n in numbers)`.

## Checking what kind of characters a string has

These methods return `True` or `False`:

```python
print("2026".isdigit())
print("Python".isalpha())
print("abc123".isalnum())
print("   ".isspace())
print("hello".islower(), "HELLO".isupper())
```

```text
True
True
True
True
True True
```

They are handy for simple input checks, such as "is this postcode all digits?"

## Padding and aligning

```python
print("7".zfill(3))
print("Total".ljust(10, ".") + "42")
print("Total".rjust(10))
print("Menu".center(14, "="))
```

```text
007
Total.....42
     Total
=====Menu=====
```

`zfill` pads numbers with leading zeros, which is useful for IDs and file names such as `photo_007.jpg`.

## Chaining methods

Because each method returns a string, you can call another method on the result. Read the chain from left to right:

```python
raw = "  Data SCIENCE basics  "
slug = raw.strip().lower().replace(" ", "-")
print(slug)
```

```text
data-science-basics
```

This one line cleans text into a "slug", the kind used in web addresses.

## A worked example: cleaning a list of names

```python
raw_names = ["  amina khan", "BILAL AHMED ", "sara  ali"]
clean = []
for raw in raw_names:
    parts = raw.split()               # also collapses double spaces
    clean.append(" ".join(parts).title())
print(clean)
```

```text
['Amina Khan', 'Bilal Ahmed', 'Sara Ali']
```

## Common mistakes

- **Not assigning the result.** `text.strip()` on its own changes nothing; write `text = text.strip()`.
- **Calling join on the list.** It is `", ".join(items)`, not `items.join(", ")`.
- **Joining non-strings.** `", ".join([1, 2])` is a `TypeError`; convert the items to text first.
- **Using `index()` when the text might be missing.** Use `find()` and check for `-1`, or use `in`.

## Summary

- Case: `upper()`, `lower()`, `title()`, `capitalize()`.
- Cleaning: `strip()`, `lstrip()`, `rstrip()`, `replace()`.
- Searching: `in`, `find()`, `index()`, `count()`, `startswith()`, `endswith()`.
- Splitting and joining: `split()`, `splitlines()`, `separator.join(list)`.
- Checks: `isdigit()`, `isalpha()`, `isalnum()`, `isspace()`.
- Methods return new strings; assign the result to keep it, and chain methods for multi-step cleaning.
