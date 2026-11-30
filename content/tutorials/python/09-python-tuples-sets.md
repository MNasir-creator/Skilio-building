---
title: Python tuples and sets
summary: Fixed sequences and collections of unique items.
chapter: Collections
minutes: 6
quiz:
  - q: "What is `len({1, 2, 2, 3})`?"
    kind: single
    options: ["4", "3", "2"]
    correct: [1]
    explain: "A set keeps only unique values, so the duplicate 2 is stored once."
  - q: "What happens with `t = (1, 2)` and then `t[0] = 5`?"
    kind: single
    options: ["t becomes (5, 2)", "An error: tuples cannot be changed", "t becomes (1, 2, 5)"]
    correct: [1]
    explain: "Tuples are immutable: you cannot change their items."
---
## Tuples

A **tuple** is like a list, but it cannot be changed after it is created (it is **immutable**). Write it with round brackets.

```python
point = (3, 4)
print(point[0])   # 3
x, y = point      # unpacking
print(x + y)      # 7
```

Use a tuple for values that belong together and should not change, like coordinates or an RGB colour.

```python
point = (3, 4)
# point[0] = 5   # TypeError: 'tuple' object does not support item assignment
```

A tuple with one item needs a trailing comma: `(5,)`.

## Sets

A **set** is an unordered collection with **no duplicates**. Write it with curly braces.

```python
tags = {"python", "data", "python"}
print(tags)        # {'data', 'python'} (order may vary)
print(len(tags))   # 2
```

Sets are great for removing duplicates and checking membership quickly:

```python
emails = ["a@x.example", "b@x.example", "a@x.example"]
unique = set(emails)
print(len(unique))           # 2
print("b@x.example" in unique)  # True
```

## Set operations

```python
a = {1, 2, 3}
b = {3, 4}
print(a | b)   # union: {1, 2, 3, 4}
print(a & b)   # intersection: {3}
print(a - b)   # difference: {1, 2}
```
