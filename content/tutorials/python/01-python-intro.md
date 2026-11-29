---
title: Python introduction
summary: What Python is, what it is used for and how a Python program runs.
chapter: Getting started
minutes: 5
quiz:
  - q: "How does Python run a program?"
    kind: single
    options: ["All lines at the same time", "One line at a time, from top to bottom", "From the last line to the first"]
    correct: [1]
    explain: "Python is an interpreted language: it reads and runs your code line by line, from the top."
  - q: "Which of these is Python commonly used for? Choose all that apply."
    kind: multiple
    options: ["Data analysis", "Web servers", "Automating tasks", "Only drawing pictures"]
    correct: [0, 1, 2]
    explain: "Python is a general-purpose language used for data, the web, automation and much more."
---
**Python** is a popular programming language. It is easy to read, which makes it a good first language, and powerful enough for professional work.

## What can Python do?

- Analyse and visualise data (with libraries such as NumPy and Pandas)
- Build web servers and APIs
- Automate boring tasks, like renaming files or filling spreadsheets
- Train machine-learning models

## Your first line of Python

```python
print("Hello, World!")
```

Output:

```text
Hello, World!
```

`print()` is a **function** that shows a value on the screen. You will use it on almost every page of this tutorial.

## How Python runs

Python is an **interpreted** language. The interpreter reads your file and runs it **one line at a time, from top to bottom**:

```python
print("First")
print("Second")
print("Third")
```

```text
First
Second
Third
```

## Python versions

This tutorial uses **Python 3**. Python 2 is no longer supported, so always install a 3.x version.
