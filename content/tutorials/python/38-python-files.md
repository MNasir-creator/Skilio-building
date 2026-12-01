---
title: Python files
summary: Read and write text files safely with open() and with, work line by line, handle CSV data and manage paths with pathlib.
chapter: Files and errors
minutes: 13
quiz:
  - q: "What does the mode \"w\" do when opening a file?"
    kind: single
    options: ["Opens for reading", "Creates the file or empties it, then writes", "Adds to the end of the file"]
    correct: [1]
    explain: "\"w\" overwrites. Use \"a\" to append to the end without deleting what is there."
  - q: "Why use `with open(...) as f:`?"
    kind: single
    options: ["It is faster", "The file is closed automatically, even if an error happens", "It makes the file read-only"]
    correct: [1]
    explain: "with guarantees the file is closed when the block ends."
  - q: "What does `f.readlines()` return?"
    kind: single
    options: ["One string with the whole file", "A list of lines, each ending in a new line character", "The number of lines"]
    correct: [1]
    explain: "readlines returns a list of lines; read returns one string."
  - q: "Which module is best for reading comma-separated files correctly?"
    kind: single
    options: ["json", "csv", "re", "math"]
    correct: [1]
    explain: "The csv module handles quotes, commas inside values and other details."
  - q: "What does `Path(\"data\") / \"sales.csv\"` create?"
    kind: single
    options: ["A division error", "A path object for data/sales.csv", "A string \"data/sales.csv\" without checking"]
    correct: [1]
    explain: "pathlib uses / to join path parts, and works on every operating system."
---
So far every value in your programs disappeared when the program ended. **Files** let programs keep data: save settings, write reports, log what happened, and read data that someone else produced, such as a spreadsheet exported as CSV. Python makes file handling short and safe. This page covers opening files, reading them whole or line by line, writing and appending, working with CSV data, and handling paths with `pathlib`.

The examples write their own small files first and then read them, so they run anywhere, including Try it yourself.

## Opening a file

`open(path, mode)` opens a file and returns a file object. The **mode** says what you want to do:

| Mode | Meaning |
|---|---|
| `"r"` | read (the default); error if the file does not exist |
| `"w"` | write; creates the file or **empties** an existing one |
| `"a"` | append; writes to the end, keeping what is there |
| `"x"` | create; error if the file already exists |

Always pass `encoding="utf-8"` for text files, so letters such as é or ü, and scripts such as Urdu, are read and written the same way on every computer.

## with: closing files automatically

Files must be closed after use. The `with` statement does it for you, even if an error happens inside the block:

```python
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("Learn Python\n")
    f.write("Practise every day\n")

with open("notes.txt", encoding="utf-8") as f:
    content = f.read()
print(content)
```

```text
Learn Python
Practise every day
```

`write()` does not add new lines for you; include `\n` yourself. When the `with` block ends, the file is closed. Use `with` for every file you open.

## Reading a file

There are three common ways to read:

```python
with open("cities.txt", "w", encoding="utf-8") as f:
    f.write("Karachi\nLahore\nQuetta\n")

with open("cities.txt", encoding="utf-8") as f:
    print(repr(f.read()))

with open("cities.txt", encoding="utf-8") as f:
    print(f.readlines())

with open("cities.txt", encoding="utf-8") as f:
    for line in f:
        print(line.strip())
```

```text
'Karachi\nLahore\nQuetta\n'
['Karachi\n', 'Lahore\n', 'Quetta\n']
Karachi
Lahore
Quetta
```

- `read()` gives the whole file as one string.
- `readlines()` gives a list of lines, each still ending in `\n`.
- Looping over the file gives one line at a time, which uses very little memory even for huge files. This is the usual choice.

Each line keeps its new-line character, so call `.strip()` (or `.rstrip("\n")`) before using it.

## Writing and appending

`"w"` replaces the whole file; `"a"` adds to the end. A log file is the classic use of append mode:

```python
with open("log.txt", "w", encoding="utf-8") as f:
    f.write("12:00 started\n")

with open("log.txt", "a", encoding="utf-8") as f:
    f.write("12:05 lesson finished\n")
    f.write("12:10 quiz passed\n")

with open("log.txt", encoding="utf-8") as f:
    print(f.read())
```

```text
12:00 started
12:05 lesson finished
12:10 quiz passed
```

`print()` can also write to a file with `file=`, which adds the new line for you:

```python
with open("report.txt", "w", encoding="utf-8") as f:
    for name, score in [("Amina", 88), ("Bilal", 72)]:
        print(f"{name}: {score}", file=f)

with open("report.txt", encoding="utf-8") as f:
    print(f.read(), end="")
```

```text
Amina: 88
Bilal: 72
```

## Processing a file line by line

Real files need cleaning: blank lines, extra spaces, comments. Combine what you know about loops and strings:

```python
with open("scores.txt", "w", encoding="utf-8") as f:
    f.write("# name,score\nAmina,88\n\nBilal, 72\nChen,95\n")

total = 0
count = 0
with open("scores.txt", encoding="utf-8") as f:
    for line in f:
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        name, score = line.split(",")
        total += int(score)
        count += 1
print(f"{count} students, average {total / count:.1f}")
```

```text
3 students, average 85.0
```

## CSV files

**CSV** (comma-separated values) is the simplest spreadsheet format, and almost every tool can export it. Splitting on commas by hand breaks when a value itself contains a comma, so use the `csv` module. `DictReader` turns each row into a dictionary keyed by the header:

```python
import csv

with open("orders.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["customer", "city", "total"])
    writer.writerow(["Amina", "Lahore", 45.0])
    writer.writerow(["Bilal", "Karachi, Sindh", 12.5])
    writer.writerow(["Chen", "Lahore", 80.0])

with open("orders.csv", encoding="utf-8", newline="") as f:
    rows = list(csv.DictReader(f))

print(rows[1]["city"])
lahore = sum(float(r["total"]) for r in rows if r["city"] == "Lahore")
print("Lahore total:", lahore)
```

```text
Karachi, Sindh
Lahore total: 125.0
```

Note that the comma inside "Karachi, Sindh" was handled correctly, and that every value comes back as **text**, so convert numbers with `float()` or `int()`. Open CSV files with `newline=""`, as the csv documentation recommends. For serious data analysis, Pandas reads CSV files in one line, as you will see in that course.

## Paths with pathlib

`pathlib` represents file paths as objects that work the same on Windows, macOS and Linux. Join parts with `/`:

```python
from pathlib import Path

folder = Path("reports")
folder.mkdir(exist_ok=True)
file = folder / "summary.txt"
file.write_text("All good\n", encoding="utf-8")

print(file.exists())
print(file.name, file.suffix, file.stem)
print(file.read_text(encoding="utf-8"), end="")
print(sorted(p.name for p in folder.glob("*.txt")))
```

```text
True
summary.txt .txt summary
All good
['summary.txt']
```

- `mkdir(exist_ok=True)` creates a folder if it does not exist.
- `write_text` and `read_text` are shortcuts for small files.
- `glob("*.txt")` finds files matching a pattern.

## Handling missing files

Opening a file that does not exist raises `FileNotFoundError`. Either check first with `Path.exists()`, or catch the error (exceptions are covered on the next page):

```python
from pathlib import Path

path = Path("missing.txt")
if path.exists():
    print(path.read_text(encoding="utf-8"))
else:
    print("No such file yet:", path)

try:
    with open("missing.txt", encoding="utf-8") as f:
        f.read()
except FileNotFoundError:
    print("Could not open the file.")
```

```text
No such file yet: missing.txt
Could not open the file.
```

## Common mistakes

- **Opening with `"w"` when you meant `"a"`**, which wipes the existing content.
- **Forgetting `encoding="utf-8"`**, so non-English text breaks on some computers.
- **Not stripping lines**, so `"Lahore\n" == "Lahore"` is `False`.
- **Forgetting that file data is text.** Convert numbers with `int()` or `float()`.
- **Using backslashes in Windows paths** in normal strings. Use `pathlib` or forward slashes.

## Summary

- `open(path, mode, encoding="utf-8")` with modes `"r"`, `"w"`, `"a"` and `"x"`.
- Always use `with`, which closes the file automatically.
- Read with `read()`, `readlines()` or, best for large files, a `for` loop over the file.
- Write with `write()` or `print(..., file=f)`; include new lines yourself with `write`.
- Use the `csv` module for CSV data, and `pathlib.Path` for paths and folders.
- Missing files raise `FileNotFoundError`; check with `exists()` or catch the error.
