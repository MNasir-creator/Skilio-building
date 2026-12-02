---
title: Python modules and packages
summary: Reuse code with import - the standard library, your own modules, packages, pip and virtual environments.
chapter: Modules
minutes: 12
quiz:
  - q: "What does `import math` do?"
    kind: single
    options: ["Copies maths formulas into your file", "Loads the math module so you can use math.sqrt and friends", "Installs a maths package from the internet"]
    correct: [1]
    explain: "import loads a module and gives you a name to use its contents."
  - q: "After `from math import sqrt`, how do you call it?"
    kind: single
    options: ["math.sqrt(9)", "sqrt(9)", "import.sqrt(9)"]
    correct: [1]
    explain: "from ... import brings the name itself into your file."
  - q: "What is `import pandas as pd` doing with `as pd`?"
    kind: single
    options: ["Installing pandas", "Giving the module a shorter name", "Importing only part of pandas"]
    correct: [1]
    explain: "as creates an alias, so you can write pd.read_csv instead of pandas.read_csv."
  - q: "Which tool installs third-party packages such as requests?"
    kind: single
    options: ["import", "pip", "python install", "setup"]
    correct: [1]
    explain: "pip install requests downloads and installs a package from PyPI."
  - q: "What is the purpose of `if __name__ == \"__main__\":`?"
    kind: single
    options: ["It makes code run faster", "Code inside runs only when the file is run directly, not when imported", "It defines the main class"]
    correct: [1]
    explain: "When a file is imported, __name__ is the module name, so the block is skipped."
---
No one writes every program from scratch. Python comes with a huge **standard library** of ready-made tools for maths, dates, files, the web, data formats and much more, and over half a million extra packages are available online. The way you use all of this is the `import` statement. This page explains how importing works, how to split your own code into modules, and how to install and manage extra packages such as NumPy and Pandas.

## What is a module?

A **module** is simply a Python file containing definitions: functions, classes and variables. When you **import** a module, Python runs that file once and gives you access to what it defines. A **package** is a folder of modules grouped together.

## import

The simplest form imports the whole module. You then use its contents with a dot:

```python
import math

print(math.sqrt(144))
print(math.pi)
print(math.ceil(4.1))
```

```text
12.0
3.141592653589793
5
```

Writing `math.` in front of each name makes it obvious where things come from.

## from ... import

You can import specific names directly into your file:

```python
from math import sqrt, floor
from statistics import mean, median

print(sqrt(81))
print(floor(9.99))
scores = [72, 88, 95, 61, 88]
print(mean(scores), median(scores))
```

```text
9.0
9
80.8 88
```

This is shorter to write, but readers can no longer see at a glance which module a name came from. Import a few specific names when they are used often; import the module when you use many of its parts.

Avoid `from module import *`, which pulls in every name at once. It can silently overwrite your own names and makes code hard to follow.

## Aliases with as

`as` gives a module or name a shorter alias. Some aliases are so common that everyone uses them:

```python
import statistics as stats
from datetime import date as Date

print(stats.mode(["a", "b", "a"]))
print(Date(2026, 12, 1).year)
```

```text
a
2026
```

You will write `import numpy as np` and `import pandas as pd` in the next courses; those aliases are a universal convention.

## Exploring a module

`dir()` lists the names a module provides, and `help()` shows its documentation:

```python
import random

names = [n for n in dir(random) if not n.startswith("_")]
print(len(names) > 20)
print("choice" in names, "shuffle" in names)
```

```text
True
True True
```

In the interactive shell, `help(random.choice)` prints a description of a function. The official documentation at docs.python.org describes every standard module.

## A tour of the standard library

A few modules you will use again and again (several have their own page next):

| Module | Use it for |
|---|---|
| `math` | square roots, rounding up/down, trigonometry, constants |
| `random` | random numbers, shuffling, sampling |
| `datetime` | dates, times and durations |
| `json` | reading and writing JSON data |
| `re` | regular expressions (text patterns) |
| `pathlib`, `os` | files, folders and paths |
| `csv` | reading and writing CSV files |
| `collections` | `Counter`, `defaultdict`, `namedtuple`, `deque` |
| `statistics` | mean, median, mode, standard deviation |
| `itertools` | combining and slicing sequences efficiently |

```python
from collections import Counter
from itertools import combinations

print(Counter("mississippi").most_common(2))
print(list(combinations(["A", "B", "C"], 2)))
```

```text
[('i', 4), ('s', 4)]
[('A', 'B'), ('A', 'C'), ('B', 'C')]
```

## Writing your own module

Any `.py` file can be imported by another file in the same folder. Suppose you save this as `pricing.py`:

```text
# pricing.py
TAX_RATE = 0.17

def with_tax(price):
    return round(price * (1 + TAX_RATE), 2)
```

Then, in `shop.py` in the same folder:

```text
# shop.py
import pricing

print(pricing.with_tax(100))   # 117.0
```

Splitting code into modules by topic (pricing, users, reports) keeps each file short and focused, and lets several programs share the same code.

## if __name__ == "__main__"

When Python runs a file directly, it sets a special variable `__name__` to `"__main__"`. When the file is **imported**, `__name__` is the module's name instead. This lets one file work both as a module and as a script:

```python
def main():
    print("Running the report...")

if __name__ == "__main__":
    main()
```

```text
Running the report...
```

Code inside the `if` block runs when you start the file with `python report.py`, but not when another file does `import report`. You will see this pattern at the bottom of most Python scripts.

## Packages

A **package** is a folder of modules. Importing uses dots to describe the path:

```text
shop/
    __init__.py
    pricing.py
    stock.py
```

```text
from shop.pricing import with_tax
import shop.stock
```

`__init__.py` marks the folder as a package (it can be empty).

## Installing packages with pip

Packages that are not part of Python are installed from the **Python Package Index** (PyPI) with **pip**, from a terminal:

```text
pip install requests
pip install numpy pandas
pip list
pip uninstall requests
```

On some systems the commands are `pip3` or `python -m pip`. After installing, you import the package as usual: `import requests`.

## Virtual environments

Different projects may need different versions of the same package. A **virtual environment** is a private folder of packages for one project, so projects do not interfere:

```text
python -m venv .venv
source .venv/bin/activate      # on Windows: .venv\Scripts\activate
pip install pandas
pip freeze > requirements.txt
```

`requirements.txt` lists the exact packages a project needs, so someone else can recreate the environment with `pip install -r requirements.txt`. Creating one environment per project is a habit every professional Python developer has.

## Common mistakes

- **Naming your file after a module**, such as `random.py` or `math.py`. Python imports your file instead of the real module.
- **`ModuleNotFoundError`** usually means the package is not installed in the environment you are using, or you activated a different virtual environment.
- **Using `from module import *`**, which hides where names come from.
- **Putting script code at the top level** of a module that others import; wrap it in `if __name__ == "__main__":`.

## Summary

- A module is a `.py` file; a package is a folder of modules.
- `import module` (use `module.name`), `from module import name`, and `import module as alias`.
- The standard library covers maths, dates, files, data formats, text patterns and more.
- Your own `.py` files can be imported; `if __name__ == "__main__":` separates script code.
- Install extra packages with `pip`, and give each project its own virtual environment.
