---
title: Python lists
summary: Ordered, changeable collections and their methods.
chapter: Collections
minutes: 8
quiz:
  - q: "After `nums = [3, 1, 2]` and `nums.append(5)`, what is `nums`?"
    kind: single
    options: ["[5, 3, 1, 2]", "[3, 1, 2, 5]", "[1, 2, 3, 5]"]
    correct: [1]
    explain: "append() adds one item to the end of the list."
  - q: "What is `len([\"a\", \"b\", \"c\"])`?"
    kind: single
    options: ["2", "3", "\"abc\""]
    correct: [1]
    explain: "len() counts the items in a list."
---
A **list** stores several items in one variable, in order. Write it with square brackets.

```python
fruits = ["apple", "banana", "cherry"]
print(fruits)
print(len(fruits))   # 3
print(fruits[0])     # apple
print(fruits[-1])    # cherry
```

Lists can hold any types, even mixed: `[1, "two", 3.0, True]`.

## Changing items

Lists are **mutable**: you can change them after creating them.

```python
fruits = ["apple", "banana", "cherry"]
fruits[1] = "mango"
fruits.append("orange")      # add to the end
fruits.insert(0, "kiwi")     # add at a position
fruits.remove("apple")       # remove by value
last = fruits.pop()          # remove and return the last item
print(fruits, last)
```

```text
['kiwi', 'mango', 'cherry'] orange
```

## Sorting

```python
scores = [72, 95, 58, 81]
scores.sort()
print(scores)            # [58, 72, 81, 95]
print(sorted(scores, reverse=True))  # new list: [95, 81, 72, 58]
```

## Looping over a list

```python
for fruit in ["apple", "banana"]:
    print(fruit.upper())
```

## List comprehensions

A short way to build a new list from another one:

```python
nums = [1, 2, 3, 4]
squares = [n * n for n in nums]
evens = [n for n in nums if n % 2 == 0]
print(squares, evens)  # [1, 4, 9, 16] [2, 4]
```
