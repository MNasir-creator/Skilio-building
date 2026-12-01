---
title: Python introduction
summary: What Python is, what people build with it, and how a Python program runs, line by line.
chapter: Getting started
minutes: 10
quiz:
  - q: "What does `print(\"Hello\")` do?"
    kind: single
    options: ["Saves Hello to a file", "Shows Hello on the screen", "Sends Hello to a printer", "Creates a variable called Hello"]
    correct: [1]
    explain: "print() writes text to the screen (the program's output)."
  - q: "In what order does Python run the lines of a simple program?"
    kind: single
    options: ["Bottom to top", "In a random order", "Top to bottom, one line at a time", "All lines at the same time"]
    correct: [2]
    explain: "Python reads a program from the first line to the last and runs each line in turn."
  - q: "Which of these are common uses of Python? (Choose all that apply.)"
    kind: multiple
    options: ["Data analysis", "Automating boring tasks", "Web servers", "Machine learning"]
    correct: [0, 1, 2, 3]
    explain: "Python is used for all of these, which is one reason it is so popular."
  - q: "Why is Python called an interpreted language?"
    kind: single
    options: ["It translates between human languages", "A program called the interpreter reads and runs your code directly", "It only runs inside a web browser"]
    correct: [1]
    explain: "You do not compile Python into a separate program first: the Python interpreter reads your file and runs it."
  - q: "What is `# This is a note` in a Python program?"
    kind: single
    options: ["An error", "A comment that Python ignores", "A heading", "A command that prints a note"]
    correct: [1]
    explain: "Everything after # on a line is a comment: it is for people reading the code, and Python skips it."
---
**Python** is a programming language: a way to give a computer exact instructions in words that people can read. It was created by Guido van Rossum and first released in 1991, and today it is one of the most used languages in the world. Schools teach it as a first language, scientists use it to analyse experiments, and companies use it to run websites, process data and train machine-learning models.

Python is popular for a simple reason: it is **easy to read**. A Python program often looks close to plain English, so you can spend your energy on the problem you are solving instead of on punctuation. At the same time it is **powerful enough for professional work**: the same language you learn in this course runs systems at large companies.

In this course you will go from your very first line of code to writing classes, handling errors and building a small project. Every page has examples you can run with **Try it yourself**, and a short quiz at the end to check what you learned.

## Your first program

The classic first program shows a greeting on the screen:

```python
print("Hello, World!")
```

```text
Hello, World!
```

`print()` is a **function**: a named action that Python already knows how to do. The text inside the brackets, in quotes, is what you want to show. Text in quotes is called a **string**.

You can print as many lines as you like. Python runs them in order:

```python
print("Welcome to Python.")
print("This is line two.")
print("And this is line three.")
```

```text
Welcome to Python.
This is line two.
And this is line three.
```

## How Python runs your code

A Python program is a list of **statements** (instructions). Python starts at the **top** and runs one statement at a time, going **down** the page. When it reaches the last line, the program ends.

This matters because order changes the result. Here a value is stored first and used afterwards:

```python
name = "Amina"
print("Hello,", name)
print("Nice to meet you.")
```

```text
Hello, Amina
Nice to meet you.
```

If you swapped the first two lines, Python would try to print `name` before it exists, and stop with an error. Thinking "top to bottom, one line at a time" will help you read every program in this course.

## Python can do maths

Python works as a very fast calculator. You can print the result of a calculation directly:

```python
print(7 + 5)
print(20 - 8)
print(6 * 7)
print(10 / 4)
```

```text
12
12
42
2.5
```

Notice that the numbers here have **no quotes**. `7 + 5` is a calculation, so Python works out `12`. If you write `"7 + 5"` in quotes, it is just text and Python prints it exactly as written:

```python
print("7 + 5")
print(7 + 5)
```

```text
7 + 5
12
```

## Comments: notes for humans

A **comment** starts with `#`. Python ignores everything after the `#` on that line, so comments are a place to explain your code to other people, or to yourself a month from now.

```python
# Work out the total price of three books
price = 12
count = 3
print(price * count)  # 36
```

```text
36
```

Good comments explain **why** you did something, not what every line does. You will see comments throughout this course; read them, they are part of the lesson.

## What can you build with Python?

Here are a few things people use Python for every day:

- **Data analysis**: reading spreadsheets, cleaning messy data and finding patterns. The NumPy and Pandas courses on this site build on this Python course.
- **Automation**: renaming hundreds of files, filling in reports, sending reminders or checking websites, so a computer does the boring parts of a job.
- **Web development**: frameworks such as Django and Flask run the server side of websites.
- **Machine learning and AI**: libraries such as scikit-learn and PyTorch are written for Python.
- **Science and engineering**: physics simulations, biology research and financial models.

One small program can already save time. This one works out how much a learner spends on coffee in a year:

```python
cups_per_day = 2
price_per_cup = 1.5
days_per_year = 365

yearly_cost = cups_per_day * price_per_cup * days_per_year
print("Coffee per year:", yearly_cost)
```

```text
Coffee per year: 1095.0
```

## Python is a language with rules

Like any language, Python has **grammar**, called **syntax**. If you break a rule, Python does not guess what you meant; it stops and shows an error message. That can feel strict at first, but error messages are helpful: they tell you which line has a problem and usually what kind of problem it is.

For example, forgetting the closing quote of a string is a syntax error:

```python-error
print("Hello)
# SyntaxError: unterminated string literal
```

Reading error messages calmly is one of the most important skills a programmer can learn. You will practise it on the **Python errors and exceptions** page later in this course.

## How to use this course

Each page follows the same pattern:

1. A short explanation of one idea.
2. Examples you can run. Press **Try it yourself** on any Python example to edit it and run it in your browser. Change numbers, change text, break it on purpose and see what happens: that is how programmers learn.
3. A list of **common mistakes**, so you can avoid them.
4. A **quiz**. Pass it to complete the page and earn XP.

Running code in the browser is for practice and never changes your score. Your progress comes from quizzes and from coding problems that are checked on our servers.

## Common mistakes

- **Forgetting the quotes around text.** `print(Hello)` makes Python look for something called `Hello`, which does not exist. Write `print("Hello")`.
- **Using curly "smart" quotes** copied from a word processor (“like this”). Python needs plain straight quotes: `"` or `'`.
- **Mixing up capital letters.** Python is case-sensitive: `Print("Hi")` is an error, because the function is called `print` in lower case.
- **Expecting quotes to calculate.** `"2 + 2"` is text. Remove the quotes to get the number `4`.

## Summary

- Python is an easy-to-read, general-purpose programming language used for data, automation, the web and AI.
- `print()` shows values on the screen. Text goes in quotes; numbers and calculations do not.
- Python runs a program from top to bottom, one statement at a time.
- Comments start with `#` and are ignored by Python.
- When you break a syntax rule, Python stops with an error message that tells you where to look.
