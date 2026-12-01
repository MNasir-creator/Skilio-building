---
title: Python methods and properties
summary: Instance, class and static methods, readable objects with __str__ and __repr__, and safe attributes with @property.
chapter: Classes
minutes: 12
quiz:
  - q: "Which decorator makes a method receive the class (cls) instead of an object?"
    kind: single
    options: ["@staticmethod", "@classmethod", "@property"]
    correct: [1]
    explain: "@classmethod methods get the class as their first argument, often used for alternative constructors."
  - q: "What does `print(obj)` use to produce its text?"
    kind: single
    options: ["__init__", "__str__ (falling back to __repr__)", "__name__"]
    correct: [1]
    explain: "print calls str(obj), which uses __str__ if it is defined."
  - q: "What does @property let you do?"
    kind: single
    options: ["Make a method run faster", "Access a method like an attribute, without brackets", "Make an attribute private"]
    correct: [1]
    explain: "With @property, account.balance runs a method but reads like an attribute."
  - q: "What does a leading underscore, as in `self._balance`, signal?"
    kind: single
    options: ["Python forbids access to it", "It is meant for internal use; code outside the class should not touch it", "It is a class attribute"]
    correct: [1]
    explain: "It is a convention, not a lock: a polite 'please do not use this directly'."
  - q: "When is a @staticmethod a good fit?"
    kind: single
    options: ["When the method needs self", "For a helper that belongs to the class but needs neither the object nor the class", "Never"]
    correct: [1]
    explain: "Static methods are plain functions grouped inside a class for organisation."
---
The previous page introduced classes with `__init__` and ordinary methods. This page adds the tools that make classes pleasant to use. You will learn how to make objects print nicely, how to build objects in more than one way with **class methods**, when to use **static methods**, and how **properties** let you protect and calculate attributes while keeping a simple interface. These are the features you will meet constantly when reading other people's classes.

## Making objects readable: __str__ and __repr__

By default, printing an object shows something unhelpful:

```python
class Product:
    def __init__(self, name, price):
        self.name = name
        self.price = price

print(Product("Notebook", 3.5))
```

The output looks like `<__main__.Product object at 0x7f...>` (the number changes each run). Define two special methods to fix that:

- `__str__`: a friendly description for users, used by `print()` and `str()`.
- `__repr__`: an exact description for developers, used in lists, the shell and debugging. A good `__repr__` looks like code that would recreate the object.

```python
class Product:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def __str__(self):
        return f"{self.name} ({self.price:.2f})"

    def __repr__(self):
        return f"Product({self.name!r}, {self.price!r})"

p = Product("Notebook", 3.5)
print(p)
print(repr(p))
print([p, Product("Pen", 1.25)])
```

```text
Notebook (3.50)
Product('Notebook', 3.5)
[Product('Notebook', 3.5), Product('Pen', 1.25)]
```

If you only write one, write `__repr__`: Python falls back to it when there is no `__str__`.

## Instance methods (the usual kind)

Ordinary methods take `self` and work with one object's data. They can call each other through `self`:

```python
class Cart:
    def __init__(self):
        self.items = []

    def add(self, name, price, qty=1):
        self.items.append((name, price, qty))

    def subtotal(self):
        return sum(price * qty for _, price, qty in self.items)

    def total(self, tax_rate=0.17):
        return round(self.subtotal() * (1 + tax_rate), 2)

cart = Cart()
cart.add("pen", 1.5, 4)
cart.add("book", 12.0)
print(cart.subtotal(), cart.total())
```

```text
18.0 21.06
```

## Class methods: alternative constructors

A **class method** receives the **class** as its first argument, by convention called `cls`. Mark it with the `@classmethod` decorator. Its most common use is an alternative way to create objects, for example from a line of text:

```python
class Student:
    def __init__(self, name, score):
        self.name = name
        self.score = score

    @classmethod
    def from_csv(cls, line):
        name, score = line.split(",")
        return cls(name.strip(), int(score))

    def __repr__(self):
        return f"Student({self.name!r}, {self.score})"

students = [Student.from_csv(row) for row in ["Amina, 88", "Bilal,72"]]
print(students)
```

```text
[Student('Amina', 88), Student('Bilal', 72)]
```

You will see this pattern in many libraries: `datetime.fromisoformat(...)`, `dict.fromkeys(...)` and Pandas' `DataFrame.from_records(...)` are all class methods.

## Static methods: helpers that belong to the class

A **static method** receives neither the object nor the class. It is a plain function placed inside the class because it belongs there logically. Mark it with `@staticmethod`:

```python
class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    @staticmethod
    def c_to_f(c):
        return c * 9 / 5 + 32

    def fahrenheit(self):
        return self.c_to_f(self.celsius)

print(Temperature.c_to_f(100))
print(Temperature(25).fahrenheit())
```

```text
212.0
77.0
```

If a helper does not need anything from the class, a normal function outside the class is often just as good. Use static methods when grouping keeps the code tidier.

## Protecting data: the underscore convention

Python has no truly private attributes. Instead, a leading underscore says "internal: please do not touch this from outside the class":

```python
class Account:
    def __init__(self, balance):
        self._balance = balance      # internal detail

    def deposit(self, amount):
        self._balance += amount

    def balance(self):
        return self._balance

acc = Account(100)
acc.deposit(50)
print(acc.balance())
```

```text
150
```

Code outside the class should use the methods, so the class can keep its rules (no negative deposits, for instance) and change its internal design later without breaking anyone.

## Properties: methods that look like attributes

Writing `acc.balance()` with brackets is fine, but often an attribute-like interface reads better. The `@property` decorator turns a method into a read-only attribute:

```python
class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    @property
    def area(self):
        return self.width * self.height

r = Rectangle(4, 5)
print(r.area)
r.width = 10
print(r.area)
```

```text
20
50
```

`r.area` is calculated fresh every time, so it is always up to date, and it cannot get out of step with `width` and `height`.

### Setters: validating changes

Add a **setter** to control what happens when someone assigns to the property. This lets you validate values while keeping the simple `obj.attribute = value` syntax:

```python
class Student:
    def __init__(self, name, age):
        self.name = name
        self.age = age          # goes through the setter below

    @property
    def age(self):
        return self._age

    @age.setter
    def age(self, value):
        if not 0 < value < 120:
            raise ValueError(f"Unrealistic age: {value}")
        self._age = value

s = Student("Hina", 22)
s.age = 23
print(s.age)
try:
    s.age = -4
except ValueError as error:
    print(error)
print(s.age)
```

```text
23
Unrealistic age: -4
23
```

Even the assignment inside `__init__` goes through the setter, so an invalid object can never be created. Properties are a big reason Python classes rarely need "getter" and "setter" methods like `get_age()` and `set_age()`.

## Choosing the right kind of method

| Kind | First parameter | Use it for |
|---|---|---|
| instance method | `self` | behaviour that uses one object's data (most methods) |
| `@classmethod` | `cls` | alternative constructors, class-wide settings |
| `@staticmethod` | none | helpers that logically belong to the class |
| `@property` | `self` | computed or validated attributes |

## Common mistakes

- **Returning nothing from `__str__` or `__repr__`.** They must return a string, not print one.
- **Calling a property with brackets**: `r.area()` raises `TypeError: 'int' object is not callable`.
- **Storing the value in the property's own name** inside a setter (`self.age = value`), which calls the setter again forever. Store it in `self._age`.
- **Using a static method when you need `self` or `cls`.**

## Summary

- `__str__` gives a friendly text for `print`; `__repr__` gives a precise one for developers.
- Instance methods use `self`; `@classmethod` methods use `cls` and often build objects; `@staticmethod` methods use neither.
- A leading underscore marks attributes as internal.
- `@property` exposes computed values like attributes; `@name.setter` validates assignments.
