---
title: Python tuples and sets
summary: Tuples for fixed groups of values and unpacking; sets for unique items and fast membership checks.
chapter: Collections
minutes: 12
quiz:
  - q: "What is the main difference between a list and a tuple?"
    kind: single
    options: ["Tuples can only hold numbers", "Tuples cannot be changed after they are created", "Tuples are unordered"]
    correct: [1]
    explain: "Tuples are immutable: no items can be added, removed or replaced."
  - q: "How do you write a tuple with one item?"
    kind: single
    options: ["(5)", "(5,)", "[5]", "tuple 5"]
    correct: [1]
    explain: "The comma makes it a tuple. (5) is just the number 5 in brackets."
  - q: "What is `len({1, 2, 2, 3, 3, 3})`?"
    kind: single
    options: ["6", "3", "1"]
    correct: [1]
    explain: "A set keeps only unique items: {1, 2, 3}."
  - q: "How do you create an empty set?"
    kind: single
    options: ["{}", "set()", "[]", "()"]
    correct: [1]
    explain: "{} is an empty dictionary. Use set() for an empty set."
  - q: "After `x, y = (3, 4)`, what is y?"
    kind: single
    options: ["3", "4", "(3, 4)"]
    correct: [1]
    explain: "Unpacking assigns the items in order: x gets 3, y gets 4."
---
Lists are not the only way to group values. Python has two more collection types that you will meet all the time. A **tuple** is like a list that can never change: perfect for values that belong together, such as a coordinate or a date. A **set** is an unordered bag of **unique** items: perfect for removing duplicates and checking membership very quickly. Choosing the right one makes your intention clear and your code faster.

## Tuples

A tuple is written with round brackets:

```python
point = (3, 4)
birthday = (1998, 7, 21)
student = ("Amina", 24, "Lahore")
print(point)
print(student[0])
print(birthday[-1])
print(len(student))
```

```text
(3, 4)
Amina
21
3
```

Indexing, slicing, `len()`, `in` and looping all work exactly as they do for lists.

### Tuples cannot be changed

Tuples are **immutable**. Once created, you cannot add, remove or replace items:

```python-error
point = (3, 4)
point[0] = 10
# TypeError: 'tuple' object does not support item assignment
```

Why would you want that? Because some data should not change by accident. A tuple tells every reader "this is a fixed record". Tuples are also slightly faster and smaller than lists, and they can be used as dictionary keys, which lists cannot.

### The comma makes the tuple

Strictly, it is the **comma** that creates a tuple, not the brackets. This matters for one-item tuples:

```python
not_a_tuple = (5)
a_tuple = (5,)
also_a_tuple = 1, 2, 3
print(type(not_a_tuple), type(a_tuple))
print(also_a_tuple)
```

```text
<class 'int'> <class 'tuple'>
(1, 2, 3)
```

### Unpacking

**Unpacking** assigns the items of a tuple to separate names in one line:

```python
student = ("Amina", 24, "Lahore")
name, age, city = student
print(name)
print(age)
print(city)
```

```text
Amina
24
Lahore
```

The number of names must match the number of items. A star (`*`) collects "the rest" into a list:

```python
scores = (91, 85, 77, 64, 58)
best, second, *others = scores
print(best, second, others)
first, *middle, last = scores
print(first, middle, last)
```

```text
91 85 [77, 64, 58]
91 [85, 77, 64] 58
```

By convention, `_` is used for values you want to ignore: `name, _, city = student`.

### Returning several values

Functions often return a tuple when they have more than one result, and the caller unpacks it:

```python
def min_max(values):
    return min(values), max(values)

low, high = min_max([12, 5, 30, 18])
print(low, high)
```

```text
5 30
```

### Looping over pairs

Lists of tuples are a common way to store small records. Unpack them right in the `for` line:

```python
cities = [("Karachi", 17.2), ("Lahore", 13.1), ("Islamabad", 1.2)]
for name, millions in cities:
    print(f"{name}: {millions} million")
```

```text
Karachi: 17.2 million
Lahore: 13.1 million
Islamabad: 1.2 million
```

### Tuple methods

Because tuples cannot change, they have only two methods:

```python
answers = ("a", "c", "a", "b", "a")
print(answers.count("a"))
print(answers.index("b"))
```

```text
3
3
```

## Sets

A set is written with curly braces. It keeps only **unique** items, and it has **no order**:

```python
tags = {"python", "data", "python", "ml", "data"}
print(len(tags))
print("ml" in tags)
```

```text
3
True
```

Because sets are unordered, they have no indexes; `tags[0]` is an error. When you print a set, the order you see is not guaranteed, so in examples we sort it first with `sorted()`.

### Removing duplicates

The most common use of a set is to get the unique values from a list:

```python
visits = ["home", "courses", "home", "problems", "courses", "home"]
unique_pages = set(visits)
print(len(visits), "visits,", len(unique_pages), "different pages")
print(sorted(unique_pages))
```

```text
6 visits, 3 different pages
['courses', 'home', 'problems']
```

If you need to remove duplicates but **keep the original order**, use `dict.fromkeys()`, because dictionaries remember insertion order:

```python
visits = ["home", "courses", "home", "problems", "courses"]
print(list(dict.fromkeys(visits)))
```

```text
['home', 'courses', 'problems']
```

### Fast membership checks

Checking `x in some_set` is very fast, even for millions of items, because sets use hashing (a clever way to find items directly). Checking `x in some_list` has to look through the list item by item. When you check membership often, convert to a set first:

```python
blocked = {"spam@example.com", "bot@example.com"}
incoming = ["ana@example.com", "bot@example.com", "li@example.com"]
allowed = [e for e in incoming if e not in blocked]
print(allowed)
```

```text
['ana@example.com', 'li@example.com']
```

### Changing a set

Sets are mutable: you can add and remove items.

```python
skills = {"python"}
skills.add("sql")
skills.add("python")         # already there: no change
skills.update(["pandas", "git"])
skills.discard("git")        # no error if missing
print(sorted(skills))
```

```text
['pandas', 'python', 'sql']
```

`remove(x)` also deletes an item but raises a `KeyError` if it is missing; `discard(x)` is the safe version.

### Empty sets and what can go in a set

`{}` creates an empty **dictionary**, not a set. Use `set()`:

```python
empty = set()
print(type({}), type(empty))
```

```text
<class 'dict'> <class 'set'>
```

Items in a set must be **immutable** (hashable): numbers, strings and tuples are fine; lists and dictionaries are not. The next page covers set maths such as union and intersection.

## Choosing between list, tuple and set

| Need | Use |
|---|---|
| Ordered items that change | list |
| A fixed record or values that must not change | tuple |
| Unique items, fast "is it there?" checks | set |

## Common mistakes

- **Writing `(5)` for a one-item tuple.** Add a comma: `(5,)`.
- **Using `{}` for an empty set.** That is a dictionary; use `set()`.
- **Expecting a set to keep order or allow indexing.** Sort it or convert to a list when order matters.
- **Unpacking the wrong number of values.** `a, b = (1, 2, 3)` raises `ValueError: too many values to unpack`.

## Summary

- Tuples are ordered and immutable; the comma creates them.
- Unpacking (`a, b = pair`, `first, *rest = items`) assigns items to names.
- Functions can return several values as a tuple.
- Sets store unique, unordered items; `set(lst)` removes duplicates.
- `in` on a set is very fast; use `add`, `update`, `discard` and `remove` to change it.
- `{}` is an empty dict; `set()` is an empty set.
