---
title: Python classes and objects
summary: Define your own types with class, create objects, store data in attributes with __init__ and add behaviour with methods.
chapter: Classes
minutes: 13
quiz:
  - q: "What is the relationship between a class and an object?"
    kind: single
    options: ["They are the same thing", "A class is a blueprint; an object is one thing built from it", "An object is a blueprint for classes"]
    correct: [1]
    explain: "Course is a class; python_course = Course(...) is an object (an instance)."
  - q: "When does `__init__` run?"
    kind: single
    options: ["When the class is defined", "Every time a new object is created", "When the program ends"]
    correct: [1]
    explain: "__init__ sets up each new object's starting data."
  - q: "What is `self` inside a method?"
    kind: single
    options: ["The class itself", "The object the method was called on", "A keyword that must be typed in capitals"]
    correct: [1]
    explain: "When you call account.deposit(50), self is account."
  - q: "Given `class Dog: def __init__(self, name): self.name = name`, what does `Dog(\"Rex\").name` return?"
    kind: single
    options: ["\"name\"", "\"Rex\"", "An error"]
    correct: [1]
    explain: "__init__ stored the argument in the attribute name."
  - q: "Two objects made from the same class..."
    kind: single
    options: ["share all their attribute values", "each have their own attribute values", "cannot exist at the same time"]
    correct: [1]
    explain: "Each instance has its own data, set in __init__."
---
So far you have used Python's built-in types: numbers, strings, lists and dictionaries. Each type bundles **data** (the characters in a string) with **behaviour** (methods such as `upper()`). **Classes** let you create your own types that do the same for things in your program: a bank account with a balance and a `deposit` method, a course with lessons and a `progress` method, a student with a name and scores. This style is called **object-oriented programming** (OOP). It is how most large Python programs and libraries, including Pandas, are organised.

## Classes and objects

A **class** is a blueprint. An **object** (also called an **instance**) is one specific thing built from that blueprint. `str` is a class; `"hello"` is an object of that class. Here is the simplest possible class:

```python
class Course:
    pass

python = Course()
pandas = Course()
print(type(python))
print(python is pandas)
```

```text
<class '__main__.Course'>
False
```

`Course()` creates a new object. `python` and `pandas` are two separate objects of the same class. Class names use **CapitalisedWords** by convention.

## Attributes and __init__

Objects store their data in **attributes**. The special method `__init__` runs automatically every time a new object is created, and sets up its starting attributes:

```python
class Course:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages
        self.completed = 0

python = Course("Python", 50)
numpy = Course("NumPy", 25)
print(python.title, python.pages, python.completed)
print(numpy.title, numpy.pages)
```

```text
Python 50 0
NumPy 25
```

When you write `Course("Python", 50)`, Python creates an empty object and calls `__init__` with that object as `self`, `"Python"` as `title` and `50` as `pages`. Lines like `self.title = title` store the values **on the object**, so each object remembers its own data.

You can read and change attributes with a dot:

```python
class Course:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages
        self.completed = 0

python = Course("Python", 50)
python.completed = 12
print(python.completed)
```

```text
12
```

## Methods: behaviour

A **method** is a function defined inside a class. Its first parameter is always `self`, the object the method is called on:

```python
class Course:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages
        self.completed = 0

    def complete_page(self):
        if self.completed < self.pages:
            self.completed += 1

    def progress(self):
        return self.completed / self.pages

python = Course("Python", 50)
for _ in range(5):
    python.complete_page()
print(python.completed)
print(f"{python.progress():.0%}")
```

```text
5
10%
```

When you call `python.complete_page()`, Python passes `python` as `self` automatically. That is why you define the method with `self` but call it without passing anything.

## Why bundle data and behaviour?

Compare a "loose" approach with a class. Without a class, the data and the functions that work on it are separate, and nothing stops you from making mistakes like a negative balance:

```python
class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("Deposit must be positive")
        self.balance += amount

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("Insufficient funds")
        self.balance -= amount

account = BankAccount("Amina", 1000)
account.deposit(250)
account.withdraw(400)
print(account.owner, account.balance)
try:
    account.withdraw(5000)
except ValueError as error:
    print("Refused:", error)
print(account.balance)
```

```text
Amina 850
Refused: Insufficient funds
850
```

The class guarantees that every balance change goes through rules. Code that uses an account does not need to know those rules; it just calls `deposit` and `withdraw`. Hiding the details behind a few clear methods is called **encapsulation**.

## Each object has its own data

```python
class Counter:
    def __init__(self):
        self.count = 0

    def increment(self):
        self.count += 1
        return self.count

a = Counter()
b = Counter()
a.increment()
a.increment()
b.increment()
print(a.count, b.count)
```

```text
2 1
```

## Class attributes

An attribute defined directly in the class body (not on `self`) is a **class attribute**, shared by all objects. It suits constants and shared settings:

```python
class Course:
    passing_score = 70          # shared by every course

    def __init__(self, title):
        self.title = title       # each course has its own

python = Course("Python")
cpp = Course("C++")
print(python.passing_score, cpp.passing_score)
Course.passing_score = 75
print(python.passing_score, cpp.passing_score)
```

```text
70 70
75 75
```

Do not use a mutable class attribute (such as a list) to store per-object data: every object would share the same list. Create such lists in `__init__` instead.

## Objects working together

Objects can hold other objects. A student can have a list of course objects:

```python
class Course:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages
        self.completed = 0

    def progress(self):
        return self.completed / self.pages


class Student:
    def __init__(self, name):
        self.name = name
        self.courses = []

    def enrol(self, course):
        self.courses.append(course)

    def report(self):
        for c in self.courses:
            print(f"{self.name} - {c.title}: {c.progress():.0%}")

hina = Student("Hina")
py = Course("Python", 50)
py.completed = 20
hina.enrol(py)
hina.enrol(Course("Pandas", 30))
hina.report()
```

```text
Hina - Python: 40%
Hina - Pandas: 0%
```

Designing programs as objects that talk to each other ("a student enrols in a course") often mirrors how people describe the real problem, which makes the code easier to understand.

## Checking objects

```python
class Course:
    def __init__(self, title):
        self.title = title

c = Course("Python")
print(isinstance(c, Course))
print(hasattr(c, "title"), hasattr(c, "pages"))
print(vars(c))
```

```text
True
True False
{'title': 'Python'}
```

`vars()` shows an object's attributes as a dictionary, which is handy when debugging.

## Common mistakes

- **Forgetting `self`** as the first parameter of a method: calling it gives `TypeError: takes 0 positional arguments but 1 was given`.
- **Forgetting `self.`** when storing data: `title = title` in `__init__` creates a local variable that disappears; write `self.title = title`.
- **Calling the class without brackets**: `account = BankAccount` refers to the class, it does not create an object.
- **Storing per-object lists as class attributes**, so every object shares them.

## Summary

- A class is a blueprint; objects (instances) are built from it with `ClassName(...)`.
- `__init__` sets up each new object's attributes on `self`.
- Methods are functions in the class; `self` is the object they were called on.
- Classes bundle data with the rules for changing it (encapsulation).
- Class attributes are shared; instance attributes belong to one object.
- Objects can contain other objects, which models real relationships.
