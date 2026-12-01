---
title: Python for loops
summary: Repeat code for every item in a list, string, dictionary or range, and build up totals and new lists as you go.
chapter: Control flow
minutes: 12
quiz:
  - q: "How many times does `for i in range(5):` run its block?"
    kind: single
    options: ["4", "5", "6"]
    correct: [1]
    explain: "range(5) gives 0, 1, 2, 3, 4: five numbers."
  - q: "What does this print? `total = 0` then `for n in [2, 4, 6]: total += n` then `print(total)`"
    kind: single
    options: ["6", "12", "246", "[2, 4, 6]"]
    correct: [1]
    explain: "The loop adds each number to total: 2 + 4 + 6 = 12."
  - q: "What do you get when you loop over a dictionary directly (`for x in d:`)?"
    kind: single
    options: ["Its values", "Its keys", "(key, value) pairs"]
    correct: [1]
    explain: "Looping over a dictionary gives its keys. Use .items() for pairs."
  - q: "What does `for ch in \"abc\": print(ch)` print?"
    kind: single
    options: ["abc on one line", "a, b and c on separate lines", "An error"]
    correct: [1]
    explain: "A for loop visits each character of a string in turn."
  - q: "What is the value of the loop variable after `for i in range(3): pass` finishes?"
    kind: single
    options: ["0", "2", "3", "It no longer exists"]
    correct: [1]
    explain: "The loop variable keeps its last value, which is 2."
---
Computers are brilliant at doing the same thing many times without getting bored or making mistakes. A **loop** repeats a block of code. The `for` loop is the one you will use most: it goes through a collection, such as a list of prices or the lines of a file, and runs its block **once for each item**. With loops, a program that handles three items handles three million in exactly the same way.

## Looping over a list

```python
courses = ["Python", "NumPy", "Pandas"]
for course in courses:
    print("I am learning", course)
print("Done!")
```

```text
I am learning Python
I am learning NumPy
I am learning Pandas
Done!
```

Here is what happens:

1. Python takes the first item, `"Python"`, and gives it the name `course`.
2. It runs the indented block.
3. It moves to the next item and repeats, until there are no items left.
4. Then the program continues after the loop.

The name after `for` (here `course`) is the **loop variable**. Choose a clear name: the singular of the list name is a good habit (`for price in prices`, `for student in students`).

## Doing something with each item

Loops are usually combined with variables that collect a result. This pattern of "start with an empty total, then add in the loop" is called an **accumulator**:

```python
prices = [12.5, 7.25, 30.0, 4.75]
total = 0
for price in prices:
    total += price
print("Total:", total)
print("Average:", total / len(prices))
```

```text
Total: 54.5
Average: 13.625
```

The same idea finds the largest value, counts matches or builds a new list:

```python
marks = [56, 91, 73, 48, 88]
highest = marks[0]
passed = 0
for mark in marks:
    if mark > highest:
        highest = mark
    if mark >= 50:
        passed += 1
print("Highest:", highest)
print("Passed:", passed, "of", len(marks))
```

```text
Highest: 91
Passed: 4 of 5
```

(Python's `max()` would find the highest mark directly, but writing it yourself shows how such functions work.)

## Looping over a string

A string is a sequence of characters, so a `for` loop visits each one:

```python
word = "level"
for ch in word:
    print(ch, end=" ")
print()
```

```text
l e v e l
```

## Looping a number of times with range()

`range()` produces a sequence of numbers, which is the usual way to repeat something a fixed number of times:

```python
for i in range(3):
    print("Round", i)
```

```text
Round 0
Round 1
Round 2
```

`range(3)` gives 0, 1 and 2: it starts at 0 and stops **before** 3. You can also give a start, a stop and a step:

```python
print(list(range(1, 6)))
print(list(range(0, 20, 5)))
print(list(range(10, 0, -3)))
```

```text
[1, 2, 3, 4, 5]
[0, 5, 10, 15]
[10, 7, 4, 1]
```

The next pages cover `range`, `enumerate` and `zip` in more depth.

## Looping over a dictionary

Looping over a dictionary gives its keys. Most of the time you want keys and values together, so use `.items()`:

```python
stock = {"pens": 40, "notebooks": 12, "bags": 0}
for item, count in stock.items():
    status = "out of stock" if count == 0 else f"{count} left"
    print(f"{item}: {status}")
```

```text
pens: 40 left
notebooks: 12 left
bags: out of stock
```

## Nested loops

A loop inside a loop runs the inner loop completely for every step of the outer loop. A multiplication table is the classic example:

```python
for row in range(1, 4):
    for col in range(1, 5):
        print(f"{row * col:3}", end="")
    print()
```

```text
  1  2  3  4
  2  4  6  8
  3  6  9 12
```

Nested loops multiply the work: 3 rows times 4 columns is 12 steps. With large data that adds up quickly, which is one reason NumPy and Pandas exist.

## Looping over a list of records

Real data is often a list of dictionaries or tuples. Loops make reports from it:

```python
orders = [
    {"customer": "Amina", "items": 3, "total": 45.0},
    {"customer": "Bilal", "items": 1, "total": 12.5},
    {"customer": "Chen", "items": 5, "total": 80.0},
]
revenue = 0
for order in orders:
    revenue += order["total"]
    if order["items"] >= 3:
        print(order["customer"], "gets a free gift")
print("Revenue:", revenue)
```

```text
Amina gets a free gift
Chen gets a free gift
Revenue: 137.5
```

## The loop variable after the loop

After the loop ends, the loop variable still holds the last value. This is rarely useful, but it explains some surprising bugs:

```python
for i in range(3):
    pass
print(i)
```

```text
2
```

## Do not change a list while looping over it

Removing items from a list while you loop over it skips items, because the positions shift under the loop:

```python
numbers = [1, 2, 2, 3]
for n in numbers:
    if n == 2:
        numbers.remove(n)
print(numbers)
```

```text
[1, 2, 3]
```

One `2` survived. Build a new list instead (a comprehension is perfect for this):

```python
numbers = [1, 2, 2, 3]
numbers = [n for n in numbers if n != 2]
print(numbers)
```

```text
[1, 3]
```

## for ... else

A `for` loop can have an `else` block. It runs when the loop finishes **without** being stopped by `break` (explained on the break and continue page). It is handy for "search, and report if nothing was found":

```python
emails = ["ana@site.example", "ben@site.example"]
for email in emails:
    if email.startswith("admin"):
        print("Found admin:", email)
        break
else:
    print("No admin account found.")
```

```text
No admin account found.
```

## Common mistakes

- **Forgetting the colon** after the `for` line, or forgetting to indent the block.
- **Putting the accumulator inside the loop.** `total = 0` must come **before** the loop, or it is reset on every step.
- **Expecting `range(5)` to include 5.** It stops at 4.
- **Changing a list while looping over it.** Loop over a copy or build a new list.
- **Indenting code that should run once after the loop**, so it runs every time.

## Summary

- `for item in collection:` runs the block once for each item.
- Loops work over lists, tuples, strings, sets, dictionaries (keys) and ranges.
- Accumulators (totals, counters, new lists) start before the loop and update inside it.
- `range(start, stop, step)` produces numbers up to, but not including, `stop`.
- Use `.items()` to loop over a dictionary's keys and values.
- Nested loops run the inner loop fully for each outer step; `for ... else` runs when no `break` happened.
