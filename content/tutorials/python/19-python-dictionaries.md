---
title: Python dictionaries
summary: Store values under named keys, look them up safely, add, change and remove entries, and loop over keys and values.
chapter: Collections
minutes: 13
quiz:
  - q: "With `person = {\"name\": \"Ali\", \"age\": 30}`, what is `person[\"age\"]`?"
    kind: single
    options: ["\"age\"", "30", "\"Ali\"", "1"]
    correct: [1]
    explain: "Square brackets with a key return the value stored under that key."
  - q: "What happens with `person[\"email\"]` when there is no \"email\" key?"
    kind: single
    options: ["It returns None", "KeyError", "It returns an empty string"]
    correct: [1]
    explain: "A missing key with [] raises KeyError. Use get() to avoid the error."
  - q: "What does `person.get(\"email\", \"none given\")` return when the key is missing?"
    kind: single
    options: ["None", "\"none given\"", "KeyError"]
    correct: [1]
    explain: "get() returns the default you give when the key is missing."
  - q: "Which of these can be a dictionary key? (Choose all that apply.)"
    kind: multiple
    options: ["\"name\"", "42", "(1, 2)", "[1, 2]"]
    correct: [0, 1, 2]
    explain: "Keys must be immutable (hashable). Lists can change, so they cannot be keys."
  - q: "What does `for k, v in d.items():` give you on each loop?"
    kind: single
    options: ["Only keys", "Only values", "Each key with its value", "The index and the key"]
    correct: [2]
    explain: "items() gives (key, value) pairs, which the loop unpacks into k and v."
---
A **dictionary** (type `dict`) stores values under **keys**, like a real dictionary stores definitions under words. Instead of asking for "item number 2", you ask for "the value called `email`". That makes dictionaries perfect for records (a person, a product, a setting), for counting things and for looking things up by name. They are one of Python's most used and most efficient types, and JSON data from the web maps straight onto them.

## Creating a dictionary

Write `key: value` pairs inside curly braces:

```python
student = {
    "name": "Amina",
    "age": 24,
    "city": "Lahore",
    "courses": ["Python", "Pandas"],
}
print(student)
print(len(student))
```

```text
{'name': 'Amina', 'age': 24, 'city': 'Lahore', 'courses': ['Python', 'Pandas']}
4
```

Keys are usually strings, and values can be anything, including lists and other dictionaries. `len()` counts the pairs. Since Python 3.7, dictionaries **remember the order** in which keys were added.

You can also build a dictionary with `dict()`:

```python
settings = dict(theme="dark", language="en")
print(settings)
```

```text
{'theme': 'dark', 'language': 'en'}
```

## Reading values

Put the key in square brackets:

```python
student = {"name": "Amina", "age": 24, "city": "Lahore"}
print(student["name"])
print(student["age"] + 1)
```

```text
Amina
25
```

If the key does not exist, Python raises a `KeyError`:

```python-error
student = {"name": "Amina"}
print(student["email"])
# KeyError: 'email'
```

### Safe reading with get()

`get()` returns `None`, or a default you choose, instead of raising an error:

```python
student = {"name": "Amina", "age": 24}
print(student.get("email"))
print(student.get("email", "not given"))
print(student.get("age", 0))
```

```text
None
not given
24
```

Use `[]` when the key **must** be there (a missing key is a real bug you want to hear about), and `get()` when it is **optional**.

## Adding and changing values

Assigning to a key adds it if it is new, or replaces the value if it exists:

```python
product = {"name": "Notebook", "price": 3.5}
product["price"] = 3.0       # change
product["stock"] = 120       # add
print(product)
```

```text
{'name': 'Notebook', 'price': 3.0, 'stock': 120}
```

Each key appears only once. Assigning to an existing key never creates a duplicate.

## Removing entries

```python
product = {"name": "Notebook", "price": 3.0, "stock": 120, "colour": "blue"}
del product["colour"]
stock = product.pop("stock")
print(product)
print("Removed stock:", stock)
print(product.pop("discount", None))
```

```text
{'name': 'Notebook', 'price': 3.0}
Removed stock: 120
None
```

`pop(key)` removes the key and returns its value. Give it a default (here `None`) to avoid a `KeyError` when the key might be missing.

## Checking for a key

`in` checks the keys:

```python
student = {"name": "Amina", "age": 24}
print("name" in student)
print("email" in student)
print("Amina" in student)
```

```text
True
False
False
```

The last line is `False` because `"Amina"` is a value, not a key.

## Looping over a dictionary

Looping over a dictionary gives you its **keys**:

```python
prices = {"apple": 1.2, "bread": 2.5, "milk": 0.99}
for item in prices:
    print(item)
```

```text
apple
bread
milk
```

Use `.items()` to get each key **and** its value, which is what you want most of the time:

```python
prices = {"apple": 1.2, "bread": 2.5, "milk": 0.99}
for item, price in prices.items():
    print(f"{item:<6} {price:>5.2f}")
```

```text
apple   1.20
bread   2.50
milk    0.99
```

`.keys()` and `.values()` give just one side:

```python
prices = {"apple": 1.2, "bread": 2.5, "milk": 0.99}
print(list(prices.keys()))
print(round(sum(prices.values()), 2))
```

```text
['apple', 'bread', 'milk']
4.69
```

## Counting with a dictionary

Counting how often things appear is a classic dictionary job. Use the item as the key and the count as the value:

```python
words = "the cat and the dog and the bird".split()
counts = {}
for word in words:
    counts[word] = counts.get(word, 0) + 1
print(counts)
```

```text
{'the': 3, 'cat': 1, 'and': 2, 'dog': 1, 'bird': 1}
```

`counts.get(word, 0)` returns the current count, or 0 the first time a word is seen. The `collections.Counter` class does the same job in one line, and you will meet it on the modules page.

## Nested dictionaries

Values can themselves be dictionaries, which lets you store structured data:

```python
users = {
    "amina": {"age": 24, "skills": ["python", "sql"]},
    "bilal": {"age": 31, "skills": ["excel"]},
}
print(users["amina"]["skills"][0])
users["bilal"]["skills"].append("python")
for username, info in users.items():
    print(username, info["age"], ", ".join(info["skills"]))
```

```text
python
amina 24 python, sql
bilal 31 excel, python
```

Read `users["amina"]["skills"][0]` from left to right: the `amina` record, then its `skills` list, then the first skill.

## A list of dictionaries

Another very common shape is a **list of dictionaries**, where each dictionary is one record. It is exactly what you get from most web APIs and JSON files:

```python
orders = [
    {"id": 1, "customer": "Ali", "total": 25.0},
    {"id": 2, "customer": "Sara", "total": 40.5},
    {"id": 3, "customer": "Ali", "total": 12.0},
]
ali_total = sum(o["total"] for o in orders if o["customer"] == "Ali")
print(ali_total)
biggest = max(orders, key=lambda o: o["total"])
print(biggest["id"])
```

```text
37.0
2
```

## What can be a key?

Keys must be **immutable**: strings, numbers and tuples are fine. Lists and dictionaries cannot be keys because they can change:

```python
distances = {("Lahore", "Karachi"): 1210, ("Lahore", "Islamabad"): 380}
print(distances[("Lahore", "Islamabad")])
```

```text
380
```

## Common mistakes

- **Using `[]` for optional keys.** Use `get()` with a default to avoid `KeyError`.
- **Expecting `in` to search values.** It checks keys; use `value in d.values()`.
- **Changing a dictionary's size while looping over it.** Loop over `list(d)` or build a new dictionary instead.
- **Using a list as a key.** Convert it to a tuple first.

## Summary

- Dictionaries map keys to values: `{"key": value}`. They keep insertion order.
- Read with `d[key]` (error if missing) or `d.get(key, default)` (safe).
- Assign to add or change; remove with `del` or `pop`.
- `in` checks keys; loop with `.items()` for key-value pairs, or `.keys()` and `.values()`.
- Dictionaries are ideal for records, counting and lookups; keys must be immutable.
