---
title: Python inheritance
summary: Build specialised classes from general ones - inherit attributes and methods, override them, use super() and polymorphism.
chapter: Classes
minutes: 12
quiz:
  - q: "In `class Mentor(User):`, which is the parent class?"
    kind: single
    options: ["Mentor", "User", "Both"]
    correct: [1]
    explain: "The class in brackets is the parent (base) class; Mentor is the child (subclass)."
  - q: "What does `super().__init__(name)` do in a child class?"
    kind: single
    options: ["Creates a second object", "Runs the parent class's __init__ so it can set up its attributes", "Deletes the parent"]
    correct: [1]
    explain: "super() gives access to the parent's methods, here its initialiser."
  - q: "What is overriding?"
    kind: single
    options: ["Deleting a method", "Defining a method in the child with the same name as one in the parent, replacing it for the child", "Calling two methods at once"]
    correct: [1]
    explain: "The child's version is used for child objects."
  - q: "If `class Admin(User)`, what is `isinstance(Admin(\"a\"), User)`?"
    kind: single
    options: ["True", "False"]
    correct: [0]
    explain: "An Admin is also a User, because Admin inherits from User."
  - q: "When is composition (having an object) better than inheritance (being one)?"
    kind: single
    options: ["Never", "When the relationship is 'has a' rather than 'is a'", "Only for numbers"]
    correct: [1]
    explain: "A Car has an Engine; it is not a kind of Engine."
---
Many things in the real world are specialised versions of something more general. A mentor is a user with extra abilities; a savings account is a bank account that also earns interest; a PDF file and an image file are both uploaded files. **Inheritance** lets one class build on another: the new **child** class automatically gets all the attributes and methods of its **parent**, and can add new ones or change the ones it inherited. It avoids copying code and expresses "is a kind of" relationships directly.

## A parent and a child

```python
class User:
    def __init__(self, name):
        self.name = name

    def greet(self):
        return f"Hello, {self.name}"


class Mentor(User):
    def review(self, project):
        return f"{self.name} is reviewing {project}"


m = Mentor("Omar")
print(m.greet())
print(m.review("Sales dashboard"))
```

```text
Hello, Omar
Omar is reviewing Sales dashboard
```

`class Mentor(User):` means "Mentor inherits from User". `Mentor` did not define `__init__` or `greet`, but it has both, inherited from `User`. It also adds its own method, `review`.

Terminology you will meet: the parent is also called the **base class** or **superclass**; the child is the **subclass** or **derived class**.

## Adding attributes with super()

Often the child needs extra data. Define `__init__` in the child and call the parent's version with `super()`, so the parent can set up its part:

```python
class User:
    def __init__(self, name, email):
        self.name = name
        self.email = email


class Mentor(User):
    def __init__(self, name, email, skills):
        super().__init__(name, email)     # let User set name and email
        self.skills = skills              # Mentor's own attribute


m = Mentor("Omar", "omar@example.com", ["Python", "SQL"])
print(m.name, m.email, m.skills)
```

```text
Omar omar@example.com ['Python', 'SQL']
```

If you forget `super().__init__(...)`, the parent's attributes are never created, and later code fails with an `AttributeError`.

## Overriding methods

A child can **override** a parent method by defining one with the same name. Child objects then use the child's version:

```python
class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def monthly_update(self):
        pass                                   # a plain account changes nothing

    def describe(self):
        return f"{self.owner}: {self.balance:.2f}"


class SavingsAccount(Account):
    def __init__(self, owner, balance=0, rate=0.01):
        super().__init__(owner, balance)
        self.rate = rate

    def monthly_update(self):
        self.balance += self.balance * self.rate


acc = Account("Hina", 1000)
sav = SavingsAccount("Bilal", 1000, rate=0.02)
for a in (acc, sav):
    a.monthly_update()
    print(a.describe())
```

```text
Hina: 1000.00
Bilal: 1020.00
```

### Extending instead of replacing

An overriding method can still use the parent's version through `super()`, adding to it instead of replacing it:

```python
class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def describe(self):
        return f"{self.owner}: {self.balance:.2f}"


class SavingsAccount(Account):
    def __init__(self, owner, balance=0, rate=0.01):
        super().__init__(owner, balance)
        self.rate = rate

    def describe(self):
        return super().describe() + f" (savings, {self.rate:.0%} a month)"


print(SavingsAccount("Bilal", 1500, 0.02).describe())
```

```text
Bilal: 1500.00 (savings, 2% a month)
```

## Polymorphism: one interface, many forms

Because every subclass has the same method names, code can work with any of them without knowing which one it has. This is called **polymorphism**:

```python
class Shape:
    def area(self):
        raise NotImplementedError("Each shape must define area()")


class Rectangle(Shape):
    def __init__(self, w, h):
        self.w, self.h = w, h

    def area(self):
        return self.w * self.h


class Circle(Shape):
    def __init__(self, r):
        self.r = r

    def area(self):
        return round(3.14159 * self.r ** 2, 2)


shapes = [Rectangle(3, 4), Circle(1), Rectangle(2, 2)]
for s in shapes:
    print(type(s).__name__, s.area())
print("Total area:", sum(s.area() for s in shapes))
```

```text
Rectangle 12
Circle 3.14
Rectangle 4
Total area: 19.14
```

The loop never checks "is this a circle?". It just calls `area()`, and each object answers in its own way. Adding a new shape later needs no changes to the loop. The base class raising `NotImplementedError` documents that every subclass must provide `area()`. (Python's `abc` module can enforce this more strictly with abstract base classes.)

## Checking types and the inheritance chain

An object of a child class **is also** an object of the parent class:

```python
class User:
    pass

class Mentor(User):
    pass

m = Mentor()
print(isinstance(m, Mentor), isinstance(m, User))
print(issubclass(Mentor, User), issubclass(User, Mentor))
print([c.__name__ for c in Mentor.__mro__])
```

```text
True True
True False
['Mentor', 'User', 'object']
```

`__mro__` (method resolution order) is the order in which Python looks for a method: first in the class itself, then in its parent, and so on, ending at `object`, the root of all Python classes.

## Inheriting from built-in types

You can inherit from built-in classes too. Custom exceptions, which you met earlier, are exactly that: they inherit from `Exception`. You can also extend types such as `dict`:

```python
class Inventory(dict):
    def low_stock(self, limit=5):
        return sorted(item for item, qty in self.items() if qty < limit)


stock = Inventory(pens=40, bags=2, books=4)
print(stock["pens"])
print(stock.low_stock())
```

```text
40
['bags', 'books']
```

## Composition: "has a" instead of "is a"

Inheritance is for **"is a kind of"** relationships. Many relationships are **"has a"** instead: a course **has** lessons; a car **has** an engine. For those, store objects as attributes (**composition**) rather than inheriting:

```python
class Lesson:
    def __init__(self, title, minutes):
        self.title = title
        self.minutes = minutes


class Course:
    def __init__(self, title):
        self.title = title
        self.lessons = []          # a Course HAS lessons

    def add(self, lesson):
        self.lessons.append(lesson)

    def total_minutes(self):
        return sum(l.minutes for l in self.lessons)


c = Course("Python")
c.add(Lesson("Intro", 10))
c.add(Lesson("Variables", 12))
print(c.title, c.total_minutes(), "minutes")
```

```text
Python 22 minutes
```

A common piece of advice is "prefer composition over inheritance": deep inheritance trees become hard to follow, while small objects combined together stay flexible. Use inheritance when a child really is a special kind of its parent and can be used anywhere the parent is expected.

## Common mistakes

- **Forgetting `super().__init__(...)`** in a child's `__init__`, so the parent's attributes are missing.
- **Misspelling an overriding method**, which silently adds a new method instead of replacing the parent's.
- **Using inheritance for "has a" relationships.** Use composition.
- **Building very deep hierarchies.** Two or three levels is usually plenty.

## Summary

- `class Child(Parent):` gives the child all of the parent's attributes and methods.
- Call `super().__init__(...)` to let the parent set up its attributes.
- Override a method by redefining it; use `super().method()` to extend instead of replace.
- Polymorphism lets code call the same method on different kinds of objects.
- `isinstance` treats a child object as a parent object too.
- Prefer composition for "has a" relationships.
