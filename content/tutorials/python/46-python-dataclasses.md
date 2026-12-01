---
title: Python dataclasses and named tuples
summary: Write classes that mainly hold data with far less code - @dataclass, default values, field(), frozen objects, ordering and NamedTuple.
chapter: Classes
minutes: 11
quiz:
  - q: "What does @dataclass write for you automatically?"
    kind: multiple
    options: ["__init__", "__repr__", "__eq__", "Your business logic"]
    correct: [0, 1, 2]
    explain: "From the fields, dataclass generates __init__, __repr__ and __eq__ (and more with options)."
  - q: "How do you give a dataclass field a list as its default?"
    kind: single
    options: ["tags: list = []", "tags: list = field(default_factory=list)", "tags = list"]
    correct: [1]
    explain: "A plain [] would be shared; default_factory creates a new list for every object."
  - q: "What does `@dataclass(frozen=True)` do?"
    kind: single
    options: ["Makes the class faster", "Makes objects read-only after creation", "Stops the class from being imported"]
    correct: [1]
    explain: "Assigning to a field of a frozen dataclass raises FrozenInstanceError."
  - q: "What do the type annotations (such as `name: str`) do at run time in a dataclass?"
    kind: single
    options: ["They convert values to that type", "They declare the fields; Python does not check the types", "They raise errors for wrong types"]
    correct: [1]
    explain: "Annotations name the fields and document types; tools like mypy can check them, Python does not."
  - q: "What is a NamedTuple?"
    kind: single
    options: ["A dictionary", "A tuple whose items can also be read by name", "A list with a name"]
    correct: [1]
    explain: "It behaves like a tuple (immutable, unpackable) but adds named fields."
---
Many classes exist mainly to **hold data**: a product with a name and a price, a point with x and y, an order with an id, a customer and a total. Writing such classes by hand means a lot of repetition: an `__init__` that copies every argument to `self`, a `__repr__` that lists every field, an `__eq__` that compares every field. Python's **dataclasses** generate all of that from a short list of fields. They are now the standard way to write data-holding classes in modern Python.

## The problem: boilerplate

A plain class for a product needs three methods before it is pleasant to use:

```python
class Product:
    def __init__(self, name, price, stock):
        self.name = name
        self.price = price
        self.stock = stock

    def __repr__(self):
        return f"Product(name={self.name!r}, price={self.price!r}, stock={self.stock!r})"

    def __eq__(self, other):
        return (self.name, self.price, self.stock) == (other.name, other.price, other.stock)

print(Product("Pen", 1.5, 40))
```

```text
Product(name='Pen', price=1.5, stock=40)
```

Every field name appears four times. Adding a field means editing three methods, and forgetting one creates a bug.

## The dataclass version

```python
from dataclasses import dataclass

@dataclass
class Product:
    name: str
    price: float
    stock: int

pen = Product("Pen", 1.5, 40)
print(pen)
print(pen.price)
print(pen == Product("Pen", 1.5, 40))
```

```text
Product(name='Pen', price=1.5, stock=40)
1.5
True
```

The `@dataclass` decorator reads the **fields** (the annotated names in the class body) and writes `__init__`, `__repr__` and `__eq__` for you. The result behaves exactly like the hand-written class.

The annotations (`str`, `float`, `int`) declare the fields and document their types, but Python does **not** check them at run time: `Product("Pen", "cheap", 40)` would be accepted. Tools such as mypy, or your editor, can check types before the program runs (see the type hints page).

## Default values

Fields can have defaults. Fields with defaults must come after fields without:

```python
from dataclasses import dataclass

@dataclass
class Lesson:
    title: str
    minutes: int = 10
    published: bool = False

print(Lesson("Variables"))
print(Lesson("Loops", 15, True))
print(Lesson("Files", published=True))
```

```text
Lesson(title='Variables', minutes=10, published=False)
Lesson(title='Loops', minutes=15, published=True)
Lesson(title='Files', minutes=10, published=True)
```

## Mutable defaults with field()

As with function defaults, a list or dictionary must not be a plain default, or every object would share it. Dataclasses refuse it outright, and `field(default_factory=...)` creates a fresh one for each object:

```python
from dataclasses import dataclass, field

@dataclass
class Student:
    name: str
    scores: list[int] = field(default_factory=list)

a = Student("Amina")
b = Student("Bilal")
a.scores.append(90)
print(a)
print(b)
```

```text
Student(name='Amina', scores=[90])
Student(name='Bilal', scores=[])
```

## Methods and properties still work

A dataclass is a normal class, so you can add methods and properties:

```python
from dataclasses import dataclass

@dataclass
class OrderLine:
    product: str
    unit_price: float
    quantity: int = 1

    @property
    def total(self):
        return round(self.unit_price * self.quantity, 2)

    def describe(self):
        return f"{self.quantity} x {self.product} = {self.total:.2f}"

lines = [OrderLine("pen", 1.5, 4), OrderLine("book", 12.0)]
for line in lines:
    print(line.describe())
print("Order total:", sum(l.total for l in lines))
```

```text
4 x pen = 6.00
1 x book = 12.00
Order total: 18.0
```

## Validation with __post_init__

Because `__init__` is generated, put validation or derived values in `__post_init__`, which runs right after it:

```python
from dataclasses import dataclass, field

@dataclass
class Rectangle:
    width: float
    height: float
    area: float = field(init=False)

    def __post_init__(self):
        if self.width <= 0 or self.height <= 0:
            raise ValueError("Sides must be positive")
        self.area = self.width * self.height

print(Rectangle(3, 4))
try:
    Rectangle(-1, 4)
except ValueError as error:
    print(error)
```

```text
Rectangle(width=3, height=4, area=12)
Sides must be positive
```

`field(init=False)` means `area` is not an argument of `__init__`; it is calculated instead.

## Frozen dataclasses

`frozen=True` makes objects **immutable**: fields cannot be changed after creation. Frozen objects are safe to share, and they can be used in sets and as dictionary keys:

```python
from dataclasses import dataclass, FrozenInstanceError

@dataclass(frozen=True)
class Coordinate:
    lat: float
    lon: float

lahore = Coordinate(31.52, 74.36)
visited = {lahore, Coordinate(24.86, 67.01), Coordinate(31.52, 74.36)}
print(len(visited))
try:
    lahore.lat = 0
except FrozenInstanceError:
    print("Coordinates cannot be changed")
```

```text
2
Coordinates cannot be changed
```

To "change" a frozen object, create a modified copy with `dataclasses.replace(lahore, lat=31.6)`.

## Sorting with order=True

`order=True` adds `<`, `<=`, `>` and `>=`, comparing fields in the order they are declared:

```python
from dataclasses import dataclass

@dataclass(order=True)
class Result:
    score: int
    name: str

results = [Result(72, "Omar"), Result(95, "Lina"), Result(72, "Ali")]
for r in sorted(results, reverse=True):
    print(r.name, r.score)
```

```text
Lina 95
Omar 72
Ali 72
```

## Converting to dictionaries

`asdict` turns a dataclass into a dictionary, ready for `json.dumps`:

```python
import json
from dataclasses import dataclass, asdict

@dataclass
class User:
    username: str
    level: int

print(json.dumps(asdict(User("hina", 4))))
```

```text
{"username": "hina", "level": 4}
```

## NamedTuple: a lightweight alternative

For small, fixed records, `typing.NamedTuple` gives you a tuple with named fields. It is immutable, can be unpacked like any tuple and uses little memory:

```python
from typing import NamedTuple

class City(NamedTuple):
    name: str
    population_m: float

cities = [City("Karachi", 17.2), City("Lahore", 13.1)]
for name, pop in cities:
    print(name, pop)
print(cities[1].name, cities[1][1])
print(max(cities, key=lambda c: c.population_m).name)
```

```text
Karachi 17.2
Lahore 13.1
Lahore 13.1
Karachi
```

Choose a **dataclass** for records that may change or need methods and validation; choose a **NamedTuple** for small, read-only records, especially when tuple behaviour (unpacking, indexing) is useful.

## Common mistakes

- **Using `[]` or `{}` as a field default.** Use `field(default_factory=list)`.
- **Putting fields with defaults before fields without.** Python raises a `TypeError`.
- **Expecting annotations to convert or check types.** They do not at run time.
- **Changing a frozen object.** Use `dataclasses.replace` to make a modified copy.

## Summary

- `@dataclass` generates `__init__`, `__repr__` and `__eq__` from annotated fields.
- Defaults are allowed; mutable defaults need `field(default_factory=...)`.
- Add methods and properties as usual; validate in `__post_init__`.
- `frozen=True` makes objects immutable and hashable; `order=True` adds sorting.
- `asdict` converts to a dictionary; `NamedTuple` is a light, immutable alternative.
