---
title: Python strings
summary: Create text values, join and repeat them, pick out characters with indexing and slicing, and loop over text.
chapter: Strings
minutes: 12
quiz:
  - q: "With `word = \"Python\"`, what is `word[0]`?"
    kind: single
    options: ["\"P\"", "\"y\"", "\"n\"", "An error"]
    correct: [0]
    explain: "Indexes start at 0, so word[0] is the first character."
  - q: "With `word = \"Python\"`, what is `word[-1]`?"
    kind: single
    options: ["\"P\"", "\"o\"", "\"n\"", "An error"]
    correct: [2]
    explain: "Negative indexes count from the end; -1 is the last character."
  - q: "What is `\"Python\"[1:4]`?"
    kind: single
    options: ["\"Pyt\"", "\"yth\"", "\"ytho\"", "\"tho\""]
    correct: [1]
    explain: "A slice includes the start index and stops before the end index: positions 1, 2 and 3."
  - q: "What is `len(\"data science\")`?"
    kind: single
    options: ["11", "12", "2", "13"]
    correct: [1]
    explain: "The space counts as a character: 4 + 1 + 7 = 12."
  - q: "What happens with `word = \"cat\"; word[0] = \"b\"`?"
    kind: single
    options: ["word becomes \"bat\"", "TypeError: strings cannot be changed", "word becomes \"bcat\""]
    correct: [1]
    explain: "Strings are immutable. Build a new string instead: \"b\" + word[1:]."
---
Text is everywhere in programs: names, messages, file contents, web pages and data from spreadsheets. In Python, text is stored as a **string** (type `str`): a sequence of characters such as letters, digits, spaces and symbols. Strings are one of the types you will use most, so this page and the next two cover them in depth. Here you will learn to create strings, combine them, measure them and pick out the parts you need.

## Creating strings

Put text inside single quotes or double quotes. Both create exactly the same kind of value:

```python
first = "Ayesha"
last = 'Khan'
print(first, last)
```

```text
Ayesha Khan
```

Having two kinds of quotes is useful when the text contains one of them:

```python
print("It's a sunny day.")
print('She said "well done".')
```

```text
It's a sunny day.
She said "well done".
```

You can also escape a quote with a backslash: `'It\'s'`.

## Multi-line strings

Triple quotes (`"""` or `'''`) let a string span several lines. The line breaks are kept:

```python
address = """Skilio Learning
12 Garden Road
Lahore"""
print(address)
```

```text
Skilio Learning
12 Garden Road
Lahore
```

## Joining and repeating

`+` joins (concatenates) strings and `*` repeats them:

```python
greeting = "Hello" + ", " + "world"
line = "-" * 20
print(greeting)
print(line)
print("ha" * 3)
```

```text
Hello, world
--------------------
hahaha
```

`+` only works between strings. To include a number, convert it with `str()` or use an f-string.

## Length with len()

`len()` counts the characters in a string, including spaces and punctuation:

```python
print(len("Python"))
print(len("data science"))
print(len(""))
```

```text
6
12
0
```

An empty string `""` has length 0. `len()` is often used to check input, for example that a password is long enough.

## Indexing: one character at a time

Each character has a position called an **index**. Indexes start at **0**, not 1:

```text
 P   y   t   h   o   n
 0   1   2   3   4   5
-6  -5  -4  -3  -2  -1
```

Use square brackets to get the character at an index. Negative indexes count from the end, so `-1` is always the last character:

```python
word = "Python"
print(word[0])
print(word[3])
print(word[-1])
print(word[-2])
```

```text
P
h
n
o
```

Asking for an index that does not exist is an error:

```python-error
word = "Python"
print(word[6])
# IndexError: string index out of range
```

The last valid index is always `len(word) - 1`.

## Slicing: several characters at once

A **slice** takes a part of a string with `[start:stop]`. It includes `start` and stops **just before** `stop`:

```python
word = "Python"
print(word[0:2])
print(word[2:5])
print(word[:3])     # from the start
print(word[3:])     # to the end
print(word[-3:])    # the last three
```

```text
Py
tho
Pyt
hon
hon
```

A helpful way to remember: `word[:n]` is the first `n` characters, and `word[n:]` is everything after them. Together they always make the whole string.

Slices never cause an index error; out-of-range positions are simply trimmed:

```python
print("Python"[2:100])
print("Python"[10:])
```

```text
thon

```

## Steps in slices

A third number sets the **step**. A step of 2 takes every second character; a step of `-1` goes backwards, which reverses a string:

```python
letters = "abcdefgh"
print(letters[::2])
print(letters[1::2])
print(letters[::-1])
```

```text
aceg
bdfh
hgfedcba
```

Reversing makes a quick palindrome check:

```python
word = "level"
print(word == word[::-1])
```

```text
True
```

## Strings cannot be changed

Strings are **immutable**: once created, their characters cannot be changed. Trying to assign to an index is an error:

```python-error
name = "cat"
name[0] = "b"
# TypeError: 'str' object does not support item assignment
```

Instead, build a **new** string and assign it to the name:

```python
name = "cat"
name = "b" + name[1:]
print(name)
```

```text
bat
```

All string methods (next page) follow this rule too: they return a new string and leave the original unchanged.

## Checking what a string contains

The `in` operator checks whether one string appears inside another:

```python
email = "learner@skilio.example"
print("@" in email)
print("gmail" in email)
print("#" not in email)
```

```text
True
False
True
```

## Looping over a string

A `for` loop visits each character in turn. Here it counts the vowels in a sentence:

```python
sentence = "Practice makes progress"
vowels = 0
for ch in sentence.lower():
    if ch in "aeiou":
        vowels += 1
print("Vowels:", vowels)
```

```text
Vowels: 7
```

## Comparing strings

`==` checks whether two strings are exactly equal, including capital letters and spaces. `<` and `>` compare alphabetically (by character codes):

```python
print("apple" == "apple")
print("Apple" == "apple")
print("apple" < "banana")
print("Zebra" < "apple")
```

```text
True
False
True
True
```

The last result is surprising: all capital letters come before all lower-case letters. To compare without caring about case, convert both sides with `.lower()` first.

## Common mistakes

- **Starting to count at 1.** The first character is index `0`; the last is `-1` or `len(s) - 1`.
- **Forgetting that the stop index is excluded.** `s[0:3]` has three characters: indexes 0, 1 and 2.
- **Trying to change a character** with `s[0] = "x"`. Create a new string instead.
- **Joining a string and a number with `+`.** Use `str()` or an f-string.

## Summary

- Strings are text in single, double or triple quotes.
- `+` joins strings, `*` repeats them and `len()` counts characters.
- Index with `s[i]` (from 0; negative counts from the end).
- Slice with `s[start:stop:step]`; the stop index is not included; `s[::-1]` reverses.
- Strings are immutable: operations create new strings.
- `in` checks for a substring, and `for ch in s` loops over characters.
