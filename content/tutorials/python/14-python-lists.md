---
title: Python lists
summary: Store many values in order, read them by index and slice, change them, loop over them and avoid the shared-list trap.
chapter: Collections
minutes: 13
quiz:
  - q: "With `nums = [10, 20, 30]`, what is `nums[1]`?"
    kind: single
    options: ["10", "20", "30", "An error"]
    correct: [1]
    explain: "List indexes start at 0, so index 1 is the second item."
  - q: "What does `nums.append(40)` do to `[10, 20, 30]`?"
    kind: single
    options: ["Adds 40 at the start", "Adds 40 at the end", "Replaces 30 with 40", "Returns a new list and leaves nums unchanged"]
    correct: [1]
    explain: "append adds one item to the end of the same list."
  - q: "What is `len([[1, 2], [3, 4]])`?"
    kind: single
    options: ["2", "4", "1"]
    correct: [0]
    explain: "The outer list has two items, each of which is a list."
  - q: "After `a = [1, 2]`, `b = a` and `b.append(3)`, what is `a`?"
    kind: single
    options: ["[1, 2]", "[1, 2, 3]", "[3]"]
    correct: [1]
    explain: "b = a does not copy the list; both names refer to the same list, so a sees the change."
  - q: "How do you make an independent copy of a list `a`?"
    kind: multiple
    options: ["a.copy()", "a[:]", "list(a)", "b = a"]
    correct: [0, 1, 2]
    explain: "copy(), a full slice and list() all create a new list. b = a only adds a second name."
---
A **list** stores several values, in order, under one name. A shopping list, the marks of a class, the lines of a file, the rows of a spreadsheet: whenever you have "many of something", a list is usually the first tool to reach for. Lists are flexible: they can grow and shrink, hold any type of value and be changed in place. This page covers creating lists, reading from them, changing them and looping over them. The next page lists the most useful list methods.

## Creating a list

Write the items inside square brackets, separated by commas:

```python
fruits = ["apple", "banana", "cherry"]
marks = [78, 92, 65, 88]
mixed = ["Ali", 29, True, 4.5]
empty = []
print(fruits)
print(marks)
print(mixed)
print(empty)
```

```text
['apple', 'banana', 'cherry']
[78, 92, 65, 88]
['Ali', 29, True, 4.5]
[]
```

Lists can hold different types at once, but in practice a list usually holds one kind of thing, which keeps your code simple.

## Length

`len()` gives the number of items:

```python
marks = [78, 92, 65, 88]
print(len(marks))
print(len([]))
```

```text
4
0
```

## Reading items by index

Like strings, lists are indexed from **0**. Negative indexes count from the end:

```python
fruits = ["apple", "banana", "cherry", "date"]
print(fruits[0])
print(fruits[2])
print(fruits[-1])
print(fruits[-2])
```

```text
apple
cherry
date
cherry
```

An index that does not exist raises an `IndexError`:

```python-error
fruits = ["apple", "banana"]
print(fruits[2])
# IndexError: list index out of range
```

## Slicing

Slices work exactly as they do for strings and return a **new list**:

```python
nums = [0, 10, 20, 30, 40, 50]
print(nums[1:4])
print(nums[:3])
print(nums[3:])
print(nums[::2])
print(nums[::-1])
```

```text
[10, 20, 30]
[0, 10, 20]
[30, 40, 50]
[0, 20, 40]
[50, 40, 30, 20, 10, 0]
```

## Changing items

Unlike strings, lists are **mutable**: you can change them after creating them. Assign to an index to replace an item:

```python
colors = ["red", "green", "blue"]
colors[1] = "yellow"
print(colors)
```

```text
['red', 'yellow', 'blue']
```

You can even replace a whole slice at once:

```python
nums = [1, 2, 3, 4, 5]
nums[1:3] = [20, 30]
print(nums)
```

```text
[1, 20, 30, 4, 5]
```

## Adding and removing items

The most common changes are adding to the end with `append()` and removing with `remove()` or `pop()`:

```python
tasks = ["read lesson", "take quiz"]
tasks.append("solve problem")      # add to the end
tasks.insert(0, "warm up")         # add at a position
print(tasks)

tasks.remove("take quiz")          # remove by value
last = tasks.pop()                 # remove and return the last item
print(tasks)
print("Removed:", last)
```

```text
['warm up', 'read lesson', 'take quiz', 'solve problem']
['warm up', 'read lesson']
Removed: solve problem
```

`del` removes by index or by slice:

```python
nums = [10, 20, 30, 40, 50]
del nums[0]
del nums[-2:]
print(nums)
```

```text
[20, 30]
```

## Checking for an item

`in` checks whether a value is in the list:

```python
guests = ["Amina", "Bilal", "Chen"]
print("Bilal" in guests)
print("Dara" not in guests)
```

```text
True
True
```

## Looping over a list

A `for` loop visits each item in order. This is the most common thing you will do with a list:

```python
prices = [4.5, 12.0, 3.25]
total = 0
for price in prices:
    total += price
print("Total:", total)
```

```text
Total: 19.75
```

When you also need the position, use `enumerate()`, which gives the index and the item together:

```python
players = ["Sara", "Omar", "Lina"]
for position, name in enumerate(players, start=1):
    print(position, name)
```

```text
1 Sara
2 Omar
3 Lina
```

## Useful built-in functions

```python
marks = [78, 92, 65, 88]
print(sum(marks))
print(min(marks), max(marks))
print(sum(marks) / len(marks))
print(sorted(marks))
print(sorted(marks, reverse=True))
```

```text
323
65 92
80.75
[65, 78, 88, 92]
[92, 88, 78, 65]
```

`sorted()` returns a new sorted list and leaves the original as it was. The next page shows `sort()`, which sorts the list in place.

## Lists inside lists

A list can contain other lists. This is a simple way to store a table: each inner list is a row.

```python
table = [
    ["Name", "Score"],
    ["Ali", 81],
    ["Zara", 94],
]
print(table[2])
print(table[2][1])
for row in table[1:]:
    print(row[0], "scored", row[1])
```

```text
['Zara', 94]
94
Ali scored 81
Zara scored 94
```

`table[2][1]` means "row 2, then item 1 of that row". For real tables of data you will later use Pandas, which is built for exactly this.

## The shared-list trap

Assigning a list to another name does **not** copy it. Both names refer to the **same** list, so a change through one name is visible through the other:

```python
original = ["a", "b"]
alias = original
alias.append("c")
print(original)
```

```text
['a', 'b', 'c']
```

To get an independent list, make a copy with `.copy()`, `list()` or a full slice `[:]`:

```python
original = ["a", "b"]
copy = original.copy()
copy.append("c")
print(original)
print(copy)
```

```text
['a', 'b']
['a', 'b', 'c']
```

These are **shallow** copies: inner lists are still shared. For lists of lists, use `copy.deepcopy()` from the `copy` module when you need a fully separate copy.

## Building a list step by step

A common pattern is to start with an empty list and append to it in a loop:

```python
marks = [45, 82, 67, 39, 90]
passed = []
for mark in marks:
    if mark >= 50:
        passed.append(mark)
print(passed)
```

```text
[82, 67, 90]
```

The list comprehensions page shows a shorter way to write exactly this.

## Common mistakes

- **Off-by-one indexing.** The first item is `[0]` and the last is `[-1]` or `[len(lst) - 1]`.
- **Thinking `b = a` copies a list.** It does not; use `a.copy()`.
- **Assigning the result of a method that returns None.** `nums = nums.append(4)` sets `nums` to `None`. Methods such as `append`, `sort` and `remove` change the list and return nothing.
- **Changing a list while looping over it**, for example removing items. Loop over a copy (`for x in items[:]`) or build a new list.

## Summary

- Lists are ordered, changeable collections written in `[ ]`.
- Index from 0, slice with `[start:stop:step]`, and assign to an index to change an item.
- `append`, `insert`, `remove`, `pop` and `del` add and remove items.
- `in` checks membership; `for` loops over items; `enumerate` adds positions.
- `sum`, `min`, `max`, `len` and `sorted` work on lists.
- `b = a` shares one list; copy with `.copy()`, `list(a)` or `a[:]`.
