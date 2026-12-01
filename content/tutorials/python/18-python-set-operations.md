---
title: Python set operations
summary: Compare groups of items with union, intersection, difference and symmetric difference, and test subsets.
chapter: Collections
minutes: 9
quiz:
  - q: "What is `{1, 2, 3} & {2, 3, 4}`?"
    kind: single
    options: ["{1, 2, 3, 4}", "{2, 3}", "{1}", "{1, 4}"]
    correct: [1]
    explain: "& is intersection: the items in both sets."
  - q: "What is `{1, 2, 3} | {2, 3, 4}`?"
    kind: single
    options: ["{1, 2, 3, 4}", "{2, 3}", "{1, 4}"]
    correct: [0]
    explain: "| is union: every item that is in either set."
  - q: "What is `{1, 2, 3} - {2, 3, 4}`?"
    kind: single
    options: ["{4}", "{1}", "{1, 4}", "{2, 3}"]
    correct: [1]
    explain: "- is difference: items in the first set that are not in the second."
  - q: "What is `{1, 2, 3} ^ {2, 3, 4}`?"
    kind: single
    options: ["{1, 4}", "{2, 3}", "{1, 2, 3, 4}"]
    correct: [0]
    explain: "^ is symmetric difference: items in exactly one of the sets."
  - q: "What does `{1, 2}.issubset({1, 2, 3})` return?"
    kind: single
    options: ["True", "False"]
    correct: [0]
    explain: "Every item of {1, 2} is in {1, 2, 3}, so it is a subset."
---
Sets really shine when you **compare groups**. Which students took both courses? Which skills does a job need that a candidate does not have yet? Which customers bought this month but not last month? These are all questions about overlap between groups, and sets answer each of them in a single operation. The ideas come from school maths (Venn diagrams), and Python gives each one an operator and a method.

The examples below wrap results in `sorted()` so the output always appears in the same order; sets themselves have no order.

## Union: everything from both

The **union** contains every item that is in either set. Use `|` or `.union()`:

```python
python_students = {"Amina", "Bilal", "Chen"}
data_students = {"Chen", "Dara", "Eman"}
everyone = python_students | data_students
print(sorted(everyone))
print(sorted(python_students.union(data_students)))
```

```text
['Amina', 'Bilal', 'Chen', 'Dara', 'Eman']
['Amina', 'Bilal', 'Chen', 'Dara', 'Eman']
```

Duplicates appear only once: Chen is in both groups but counted once.

## Intersection: only what both share

The **intersection** contains only the items in **both** sets. Use `&` or `.intersection()`:

```python
python_students = {"Amina", "Bilal", "Chen"}
data_students = {"Chen", "Dara", "Eman", "Bilal"}
both = python_students & data_students
print(sorted(both))
```

```text
['Bilal', 'Chen']
```

## Difference: in the first but not the second

The **difference** `a - b` contains items in `a` that are **not** in `b`. Order matters:

```python
required = {"python", "sql", "pandas", "git"}
candidate = {"python", "excel", "git"}
missing = required - candidate
extra = candidate - required
print("Still to learn:", sorted(missing))
print("Extra skills:", sorted(extra))
```

```text
Still to learn: ['pandas', 'sql']
Extra skills: ['excel']
```

This is a perfect example of how sets make a real question easy: "which required skills is this person missing?" is one line.

## Symmetric difference: in exactly one

The **symmetric difference** contains items that are in one set or the other, **but not both**. Use `^` or `.symmetric_difference()`:

```python
last_month = {"ana", "ben", "cara"}
this_month = {"ben", "cara", "dev"}
changed = last_month ^ this_month
print(sorted(changed))
```

```text
['ana', 'dev']
```

Ana left and Dev joined: the symmetric difference shows everyone whose status changed.

## Operators versus methods

The operators (`|`, `&`, `-`, `^`) need **sets on both sides**. The methods accept any collection, such as a list, which is sometimes more convenient:

```python
tags = {"python", "data"}
print(sorted(tags.union(["ml", "python"])))
print(sorted(tags.intersection(("data", "web"))))
```

```text
['data', 'ml', 'python']
['data']
```

Methods also accept several collections at once: `a.union(b, c, d)`.

## Comparing sets: subsets and supersets

You can ask whether one set is contained in another:

```python
basics = {"variables", "loops"}
covered = {"variables", "loops", "functions"}
print(basics.issubset(covered))
print(covered.issuperset(basics))
print(basics <= covered)
print(basics < covered)
```

```text
True
True
True
True
```

- `a <= b` (or `a.issubset(b)`): every item of `a` is in `b`.
- `a < b`: a subset, and `b` has at least one extra item.
- `a >= b` (or `a.issuperset(b)`): `a` contains everything in `b`.

`isdisjoint()` checks that two sets share **nothing**:

```python
morning = {"Ali", "Sara"}
evening = {"Omar", "Lina"}
print(morning.isdisjoint(evening))
```

```text
True
```

Equality with `==` ignores order, because sets have none:

```python
print({1, 2, 3} == {3, 2, 1})
```

```text
True
```

## Updating a set in place

Each operation has an in-place version that changes the set instead of making a new one: `|=`, `&=`, `-=` and `^=` (or the methods `update`, `intersection_update`, `difference_update` and `symmetric_difference_update`):

```python
seen = {"home", "about"}
seen |= {"courses", "home"}
print(sorted(seen))
seen -= {"about"}
print(sorted(seen))
```

```text
['about', 'courses', 'home']
['courses', 'home']
```

## A worked example: comparing two class lists

```python
monday = ["Amina", "Bilal", "Chen", "Dara", "Amina"]
friday = ["Chen", "Dara", "Eman", "Farah"]

mon, fri = set(monday), set(friday)
print("Came both days:", sorted(mon & fri))
print("Only Monday:", sorted(mon - fri))
print("Only Friday:", sorted(fri - mon))
print("Different people in total:", len(mon | fri))
```

```text
Came both days: ['Chen', 'Dara']
Only Monday: ['Amina', 'Bilal']
Only Friday: ['Eman', 'Farah']
Different people in total: 6
```

Notice that Amina appeared twice on Monday's list, but converting to a set removed the duplicate before any comparison.

## frozenset: a set that cannot change

A `frozenset` is an immutable set. Because it cannot change, it can be stored inside another set or used as a dictionary key:

```python
team_a = frozenset(["Ali", "Sara"])
teams = {team_a, frozenset(["Omar", "Lina"])}
print(len(teams))
print(frozenset(["Sara", "Ali"]) in teams)
```

```text
2
True
```

## Common mistakes

- **Getting difference the wrong way round.** `a - b` and `b - a` are different; read it as "a without b".
- **Using operators with a list.** `{1, 2} | [3]` is a `TypeError`; use `.union([3])` or convert the list with `set()`.
- **Expecting a fixed order** when printing results. Sort them if order matters.
- **Forgetting duplicates are removed.** `len(set(items))` counts different values, not all values.

## Summary

- Union `|`: in either set. Intersection `&`: in both. Difference `-`: in the first only. Symmetric difference `^`: in exactly one.
- Methods (`union`, `intersection`, ...) accept any collection; operators need sets.
- `issubset` / `<=`, `issuperset` / `>=` and `isdisjoint` compare sets.
- `|=`, `&=`, `-=`, `^=` update a set in place.
- `frozenset` is an immutable set that can be put inside other sets.
