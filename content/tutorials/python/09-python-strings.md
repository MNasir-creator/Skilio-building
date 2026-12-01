---
title: Python strings
summary: Create, slice, format and change text.
chapter: Basics
minutes: 8
quiz:
  - q: "With `s = \"Python\"`, what is `s[0]`?"
    kind: single
    options: ["\"P\"", "\"y\"", "\"n\"", "An error"]
    correct: [0]
    explain: "Indexes start at 0, so s[0] is the first character."
  - q: "What is `\"data\".upper()`?"
    kind: single
    options: ["\"Data\"", "\"DATA\"", "\"data\""]
    correct: [1]
    explain: "upper() returns a new string with every letter in capitals."
  - q: "With `s = \"Python\"`, what is `s[1:4]`?"
    kind: single
    options: ["\"Pyt\"", "\"yth\"", "\"ytho\""]
    correct: [1]
    explain: "A slice includes the start index and stops before the end index: characters 1, 2 and 3."
---
A **string** is text inside single or double quotes. Both work the same way.

```python
a = "Hello"
b = 'Hello'
print(a == b)  # True
```

## Length and indexing

```python
s = "Python"
print(len(s))   # 6
print(s[0])     # P   (first character)
print(s[-1])    # n   (last character)
```

## Slicing

`s[start:end]` returns the characters from `start` up to, but **not including**, `end`.

```python
s = "Python"
print(s[1:4])  # yth
print(s[:2])   # Py
print(s[2:])   # thon
```

## Useful methods

```python
s = "  Hello, World  "
print(s.strip())          # "Hello, World"
print(s.lower())          # "  hello, world  "
print(s.upper())          # "  HELLO, WORLD  "
print(s.replace("H", "J"))# "  Jello, World  "
print("a,b,c".split(",")) # ['a', 'b', 'c']
```

Strings are **immutable**: methods return a new string and leave the original unchanged.

## Joining and f-strings

```python
first = "Ada"
last = "Lovelace"
print(first + " " + last)
print(f"{first} {last} was born in {1815}.")
```

```text
Ada Lovelace
Ada Lovelace was born in 1815.
```

f-strings (with an `f` before the quote) are the clearest way to put values into text.
