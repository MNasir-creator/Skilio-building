---
title: "Python project: a budget tracker"
summary: Put the whole course together - build a small budget tracker with dataclasses, functions, validation, files, JSON and a clear report.
chapter: Advanced
minutes: 20
quiz:
  - q: "Why does the project store amounts in whole paisa (or cents) as int?"
    kind: single
    options: ["ints are shorter to type", "To avoid floating-point rounding errors with money", "JSON cannot store floats"]
    correct: [1]
    explain: "Whole numbers add up exactly; floats like 0.1 + 0.2 do not."
  - q: "Which tool groups the spending totals by category in one pass?"
    kind: single
    options: ["sorted", "collections.defaultdict(int)", "re.findall", "random.choice"]
    correct: [1]
    explain: "defaultdict(int) starts each new category at 0, so totals[category] += amount works immediately."
  - q: "Why is validation done in __post_init__?"
    kind: single
    options: ["It runs faster", "So every Transaction, however it is created, is checked once", "Dataclasses cannot have methods"]
    correct: [1]
    explain: "Every new object goes through __post_init__, so invalid data cannot enter the tracker."
  - q: "What does saving to JSON allow?"
    kind: single
    options: ["Faster maths", "Keeping the data after the program ends and loading it again later", "Sorting the list"]
    correct: [1]
    explain: "Files make data persistent; JSON is a readable, standard format."
  - q: "What is a good next step after finishing this course?"
    kind: multiple
    options: ["Solve the practice problems on this site", "Start the NumPy and Pandas courses", "Extend this project with new features", "Never write code again"]
    correct: [0, 1, 2]
    explain: "Practice, the data courses and your own projects all build on what you learned."
---
Congratulations on reaching the last page of the Python course. Learning features one at a time is important, but real skill comes from **combining** them to solve a whole problem. On this page you will build a small but complete program: a **personal budget tracker**. It records income and spending, checks that the data is valid, groups spending by category, warns when you go over a budget, and saves everything to a JSON file. Every part uses something you learned earlier, and the section headings point you back to those pages.

Read each step, run it with Try it yourself, and change things. The final section suggests ways to extend the project on your own.

## Step 1: plan the program

Before writing code, describe what it must do in plain words:

1. Store **transactions**: a date, a description, a category and an amount.
2. Reject invalid data, such as an empty description or an amount of zero.
3. Report the total income, total spending and balance.
4. Total the spending per category and compare it with a monthly budget.
5. Save the transactions to a file and load them again.

Writing the requirements first makes the code easier to plan and to test. It is also exactly what professional developers do before starting a feature.

## Step 2: model a transaction (dataclasses, validation)

A transaction is a record of data, so a dataclass fits. Money is stored as a whole number of **paisa** (1 rupee = 100 paisa) to avoid floating-point rounding errors (numbers page). Positive amounts are income; negative amounts are spending.

```python
from dataclasses import dataclass
from datetime import date

@dataclass
class Transaction:
    day: date
    description: str
    category: str
    amount: int          # in paisa; negative means spending

    def __post_init__(self):
        if not self.description.strip():
            raise ValueError("description cannot be empty")
        if self.amount == 0:
            raise ValueError("amount cannot be zero")
        self.category = self.category.strip().lower()

t = Transaction(date(2026, 12, 1), "Salary", "Income", 15_000_000)
print(t)
try:
    Transaction(date(2026, 12, 2), "  ", "food", -50_000)
except ValueError as error:
    print("Rejected:", error)
```

```text
Transaction(day=datetime.date(2026, 12, 1), description='Salary', category='income', amount=15000000)
Rejected: description cannot be empty
```

Validation in `__post_init__` (dataclasses page) means no invalid transaction can ever enter the tracker, however it is created. Cleaning the category with `strip().lower()` (string methods page) means "Food" and "food " count as the same category.

## Step 3: helpers for money (functions, formatting)

Small, well-named functions keep the rest of the code readable:

```python
def to_paisa(rupees: float) -> int:
    return round(rupees * 100)

def money(paisa: int) -> str:
    sign = "-" if paisa < 0 else ""
    return f"{sign}Rs {abs(paisa) / 100:,.2f}"

print(to_paisa(1250.5))
print(money(125050), money(-4599))
```

```text
125050
Rs 1,250.50 -Rs 45.99
```

The f-string format `:,.2f` adds thousands separators and two decimals (string formatting page).

## Step 4: the tracker class (classes, methods, comprehensions)

The tracker holds the list of transactions and answers questions about it:

```python
from collections import defaultdict
from dataclasses import dataclass
from datetime import date

@dataclass
class Transaction:
    day: date
    description: str
    category: str
    amount: int

class Budget:
    def __init__(self, limits: dict[str, int] | None = None):
        self.transactions: list[Transaction] = []
        self.limits = limits or {}

    def add(self, t: Transaction) -> None:
        self.transactions.append(t)

    def income(self) -> int:
        return sum(t.amount for t in self.transactions if t.amount > 0)

    def spending(self) -> int:
        return -sum(t.amount for t in self.transactions if t.amount < 0)

    def balance(self) -> int:
        return self.income() - self.spending()

    def by_category(self) -> dict[str, int]:
        totals: dict[str, int] = defaultdict(int)
        for t in self.transactions:
            if t.amount < 0:
                totals[t.category] += -t.amount
        return dict(sorted(totals.items(), key=lambda kv: kv[1], reverse=True))

    def over_budget(self) -> list[str]:
        spent = self.by_category()
        return [cat for cat, limit in self.limits.items() if spent.get(cat, 0) > limit]

b = Budget(limits={"food": 2_000_000, "transport": 800_000})
b.add(Transaction(date(2026, 12, 1), "Salary", "income", 15_000_000))
b.add(Transaction(date(2026, 12, 2), "Groceries", "food", -1_250_000))
b.add(Transaction(date(2026, 12, 3), "Fuel", "transport", -900_000))
b.add(Transaction(date(2026, 12, 5), "Dinner out", "food", -450_000))
print(b.income(), b.spending(), b.balance())
print(b.by_category())
print(b.over_budget())
```

```text
15000000 2600000 12400000
{'food': 1700000, 'transport': 900000}
['transport']
```

Notice how each method is short and does one thing. `defaultdict(int)` groups the totals (dictionary methods page), the comprehension in `over_budget` filters the categories (list comprehensions page), and sorting by value uses a `lambda` key (lambda page).

## Step 5: a readable report (loops, alignment)

Numbers are only useful if people can read them. A report method turns the data into a tidy table:

```python
def report(budget_totals: dict[str, int], limits: dict[str, int]) -> None:
    print(f"{'Category':<12}{'Spent':>14}{'Limit':>14}  Status")
    for cat, spent in budget_totals.items():
        limit = limits.get(cat)
        if limit is None:
            status, limit_text = "", "-"
        else:
            status = "OVER" if spent > limit else "ok"
            limit_text = f"{limit / 100:,.2f}"
        print(f"{cat:<12}{spent / 100:>14,.2f}{limit_text:>14}  {status}")

report({"food": 1_700_000, "transport": 900_000, "books": 120_000},
       {"food": 2_000_000, "transport": 800_000})
```

```text
Category             Spent         Limit  Status
food             17,000.00     20,000.00  ok
transport         9,000.00      8,000.00  OVER
books             1,200.00             -
```

## Step 6: saving and loading (files, JSON, dates)

To keep data between runs, convert the transactions to dictionaries, store dates as ISO text, and write JSON (JSON and dates pages):

```python
import json
from dataclasses import dataclass, asdict
from datetime import date
from pathlib import Path

@dataclass
class Transaction:
    day: date
    description: str
    category: str
    amount: int

def save(transactions: list[Transaction], path: Path) -> None:
    rows = [asdict(t) | {"day": t.day.isoformat()} for t in transactions]
    path.write_text(json.dumps(rows, indent=2), encoding="utf-8")

def load(path: Path) -> list[Transaction]:
    if not path.exists():
        return []
    rows = json.loads(path.read_text(encoding="utf-8"))
    return [Transaction(date.fromisoformat(r["day"]), r["description"], r["category"], r["amount"]) for r in rows]

data = [
    Transaction(date(2026, 12, 1), "Salary", "income", 15_000_000),
    Transaction(date(2026, 12, 2), "Groceries", "food", -1_250_000),
]
file = Path("budget.json")
save(data, file)
again = load(file)
print(again == data)
print(again[1])
print(load(Path("missing.json")))
```

```text
True
Transaction(day=datetime.date(2026, 12, 2), description='Groceries', category='food', amount=-1250000)
[]
```

`load` returns an empty list when the file does not exist yet, so the very first run works (files page). Comparing `again == data` is a quick check that nothing was lost in the round trip; dataclasses compare field by field.

## Step 7: importing from CSV text (csv, error handling)

Banks often export statements as CSV. A loader that skips bad rows instead of crashing makes the tool robust (exceptions page):

```python
import csv
import io
from datetime import date

statement = """date,description,category,amount
2026-12-07,Bus pass,transport,-1500
2026-12-08,Freelance job,income,25000
2026-12-09,Broken row,food,abc
2026-12-10,Lunch,food,-650.50
"""

good, skipped = [], []
for row in csv.DictReader(io.StringIO(statement)):
    try:
        good.append((date.fromisoformat(row["date"]), row["description"], row["category"], round(float(row["amount"]) * 100)))
    except ValueError:
        skipped.append(row["description"])
print(len(good), "imported; skipped:", skipped)
print(good[-1])
```

```text
3 imported; skipped: ['Broken row']
(datetime.date(2026, 12, 10), 'Lunch', 'food', -65050)
```

`io.StringIO` makes a string behave like a file, which is handy for testing; in a real program you would `open()` the downloaded file instead.

## Step 8: test the important parts

A few assertions protect the logic as you add features (raising exceptions page):

```python
def to_paisa(rupees: float) -> int:
    return round(rupees * 100)

def money(paisa: int) -> str:
    sign = "-" if paisa < 0 else ""
    return f"{sign}Rs {abs(paisa) / 100:,.2f}"

assert to_paisa(0.1) + to_paisa(0.2) == to_paisa(0.3)
assert money(123456) == "Rs 1,234.56"
assert money(-5) == "-Rs 0.05"
print("all checks passed")
```

```text
all checks passed
```

The first check proves the point of storing paisa: with floats, `0.1 + 0.2 == 0.3` is false; with whole paisa it is true.

## Ideas to extend the project

Make it yours. Each idea practises a part of the course:

- **Monthly reports**: group transactions by month with `t.day.strftime("%Y-%m")`.
- **A command menu**: read commands with `input()` and dispatch them with `match`.
- **Recurring bills**: a generator that yields a rent transaction on the first day of every month.
- **Savings goals**: a class that tracks progress towards a target with a `@property` for the percentage.
- **Charts**: after the NumPy and Pandas courses, load the JSON into a DataFrame and plot spending over time.

## What you have learned

Over 50 pages you have gone from `print("Hello, World!")` to a structured program with classes, validation, files, JSON, error handling and tests. You now know the core of Python that every library is built on. Good next steps:

1. Solve the **practice problems** on this site; they are checked on our servers and earn XP.
2. Continue with **NumPy**, then **Pandas**, to work with data at scale.
3. Build something you care about, and show it in your portfolio.

## Summary

- Plan requirements before writing code.
- Model records with dataclasses and validate them in `__post_init__`.
- Store money as whole numbers of the smallest unit to avoid rounding errors.
- Keep methods small; use `defaultdict`, comprehensions and `sorted` with keys for summaries.
- Save and load with JSON and `pathlib`, handle bad input with `try`/`except`, and protect logic with tests.
