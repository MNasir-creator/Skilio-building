---
title: Python list methods
summary: Add, remove, find, count, sort and reverse items with the built-in list methods, and know which ones change the list.
chapter: Collections
minutes: 12
quiz:
  - q: "What is the difference between `append` and `extend`?"
    kind: single
    options: ["There is none", "append adds one item; extend adds each item from another collection", "extend adds to the start"]
    correct: [1]
    explain: "lst.append([1, 2]) adds the list as one item; lst.extend([1, 2]) adds 1 and 2 separately."
  - q: "What does `nums.sort()` return?"
    kind: single
    options: ["The sorted list", "None", "A copy of the list"]
    correct: [1]
    explain: "sort() sorts the list in place and returns None. Use sorted(nums) for a new list."
  - q: "What does `[\"b\", \"a\", \"b\"].count(\"b\")` return?"
    kind: single
    options: ["1", "2", "3", "0"]
    correct: [1]
    explain: "count returns how many times the value appears."
  - q: "How do you sort words by their length?"
    kind: single
    options: ["words.sort(len)", "words.sort(key=len)", "words.sort(length=True)"]
    correct: [1]
    explain: "key=len tells sort to compare the length of each word."
  - q: "What happens with `[1, 2].remove(5)`?"
    kind: single
    options: ["Nothing", "ValueError", "It removes the last item"]
    correct: [1]
    explain: "remove raises ValueError when the value is not in the list. Check with `in` first."
---
Lists come with a set of **methods**: built-in functions you call with a dot, such as `scores.append(90)`. Unlike string methods, most list methods **change the list in place** and return `None`. That difference trips up many beginners, so this page groups the methods by what they do and makes it clear which ones change the list and which ones just give you information.

## The full set at a glance

| Method | What it does | Returns |
|---|---|---|
| `append(x)` | add `x` to the end | `None` |
| `extend(items)` | add every item from another collection | `None` |
| `insert(i, x)` | insert `x` before position `i` | `None` |
| `remove(x)` | remove the first `x` | `None` |
| `pop(i)` | remove and return the item at `i` (default: last) | the item |
| `clear()` | remove everything | `None` |
| `index(x)` | position of the first `x` | an int |
| `count(x)` | how many times `x` appears | an int |
| `sort()` | sort in place | `None` |
| `reverse()` | reverse in place | `None` |
| `copy()` | shallow copy | a new list |

## Adding items: append, extend, insert

```python
cart = ["bread"]
cart.append("milk")
cart.extend(["eggs", "jam"])
cart.insert(1, "butter")
print(cart)
```

```text
['bread', 'butter', 'milk', 'eggs', 'jam']
```

Be careful with `append` and `extend`: `append` always adds **one** item, even if that item is a list.

```python
a = [1, 2]
a.append([3, 4])
print(a)

b = [1, 2]
b.extend([3, 4])
print(b)
```

```text
[1, 2, [3, 4]]
[1, 2, 3, 4]
```

`extend` accepts any collection, including a string, which adds each character:

```python
letters = ["a"]
letters.extend("bc")
print(letters)
```

```text
['a', 'b', 'c']
```

## Removing items: remove, pop, clear

`remove(x)` deletes the first item equal to `x`. If `x` is not in the list, you get a `ValueError`, so check with `in` first when you are not sure:

```python
queue = ["Ali", "Sara", "Ali", "Omar"]
queue.remove("Ali")          # only the first Ali
print(queue)

if "Zain" in queue:
    queue.remove("Zain")
print(queue)
```

```text
['Sara', 'Ali', 'Omar']
['Sara', 'Ali', 'Omar']
```

`pop()` removes an item **and gives it back**, which is useful when you want to use it. Without an argument it takes the last item:

```python
stack = ["page 1", "page 2", "page 3"]
current = stack.pop()
first = stack.pop(0)
print(current)
print(first)
print(stack)
```

```text
page 3
page 1
['page 2']
```

Taking items from the end with `append` and `pop` makes a list work as a **stack** (last in, first out), like the Back button in a browser.

`clear()` empties the list but keeps the same list object:

```python
log = ["a", "b"]
log.clear()
print(log, len(log))
```

```text
[] 0
```

## Finding items: index and count

```python
answers = ["b", "a", "c", "a", "d"]
print(answers.index("a"))
print(answers.count("a"))
print(answers.count("z"))
```

```text
1
2
0
```

`index` raises a `ValueError` when the value is missing; `count` simply returns `0`.

## Sorting

`sort()` arranges the list in place, smallest first. `reverse=True` sorts largest first:

```python
marks = [72, 95, 58, 81]
marks.sort()
print(marks)
marks.sort(reverse=True)
print(marks)
```

```text
[58, 72, 81, 95]
[95, 81, 72, 58]
```

Strings sort alphabetically, with all capital letters before lower-case ones. Use `key=str.lower` to sort without caring about case:

```python
names = ["zara", "Ali", "bilal", "Chen"]
names.sort()
print(names)
names.sort(key=str.lower)
print(names)
```

```text
['Ali', 'Chen', 'bilal', 'zara']
['Ali', 'bilal', 'Chen', 'zara']
```

### Sorting with a key

The `key` argument is a function applied to each item; the list is sorted by the results. This is very powerful:

```python
words = ["banana", "kiwi", "apple", "fig"]
words.sort(key=len)
print(words)
```

```text
['fig', 'kiwi', 'apple', 'banana']
```

To sort a list of records, use a small `lambda` function (explained on its own page) to pick the field:

```python
students = [("Sara", 88), ("Omar", 72), ("Lina", 95)]
students.sort(key=lambda s: s[1], reverse=True)
for name, score in students:
    print(name, score)
```

```text
Lina 95
Sara 88
Omar 72
```

## sort() versus sorted()

This is the most important distinction on the page:

- `lst.sort()` changes `lst` and returns `None`.
- `sorted(lst)` leaves `lst` alone and returns a **new** sorted list.

```python
original = [3, 1, 2]
new = sorted(original)
print(original, new)

result = original.sort()
print(original, result)
```

```text
[3, 1, 2] [1, 2, 3]
[1, 2, 3] None
```

Use `sorted()` when you need to keep the original order, and `sort()` when you do not.

## Reversing

`reverse()` flips the order in place. The slice `[::-1]` and the function `reversed()` give a reversed version without changing the list:

```python
steps = ["one", "two", "three"]
print(steps[::-1])
print(list(reversed(steps)))
steps.reverse()
print(steps)
```

```text
['three', 'two', 'one']
['three', 'two', 'one']
['three', 'two', 'one']
```

## Copying

`copy()` returns a new list with the same items, so you can change one without affecting the other:

```python
week1 = ["read", "quiz"]
week2 = week1.copy()
week2.append("project")
print(week1)
print(week2)
```

```text
['read', 'quiz']
['read', 'quiz', 'project']
```

## A worked example: a to-do list

```python
todo = []
todo.append("Finish lesson 15")
todo.append("Solve 2 problems")
todo.insert(0, "Check streak")
done = todo.pop(0)
todo.extend(["Review notes", "Take quiz"])
todo.sort()
print("Done:", done)
for i, task in enumerate(todo, start=1):
    print(f"{i}. {task}")
```

```text
Done: Check streak
1. Finish lesson 15
2. Review notes
3. Solve 2 problems
4. Take quiz
```

## Common mistakes

- **Assigning the result of an in-place method.** `marks = marks.sort()` makes `marks` equal to `None`.
- **Using `append` when you meant `extend`**, which nests a list inside your list.
- **Calling `remove` or `index` on a missing value.** Both raise `ValueError`; check with `in` first.
- **Sorting mixed types.** `[3, "a"].sort()` raises a `TypeError`, because numbers and text cannot be compared.

## Summary

- Adding: `append` (one item), `extend` (many items), `insert` (at a position).
- Removing: `remove` (by value), `pop` (by position, returns the item), `clear` (everything).
- Finding: `index` and `count`.
- Ordering: `sort(key=..., reverse=...)` and `reverse()` change the list; `sorted()` and `reversed()` do not.
- In-place methods return `None`, so never assign their result.
