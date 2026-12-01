---
title: Python lambda functions
summary: Write small one-line functions with lambda and use them with sorted, max, min, map and filter.
chapter: Functions
minutes: 9
quiz:
  - q: "What is `(lambda x: x * 3)(4)`?"
    kind: single
    options: ["7", "12", "43", "A function"]
    correct: [1]
    explain: "The lambda multiplies its argument by 3, and it is called with 4."
  - q: "What can the body of a lambda contain?"
    kind: single
    options: ["Any number of statements", "A single expression", "Only a return statement"]
    correct: [1]
    explain: "A lambda's body is one expression, whose value is returned automatically."
  - q: "What does `sorted(words, key=lambda w: len(w))` do?"
    kind: single
    options: ["Sorts words alphabetically", "Sorts words by length", "Removes short words"]
    correct: [1]
    explain: "The key function gives each word's length, and sorted orders by those lengths."
  - q: "What is `list(filter(lambda n: n > 2, [1, 2, 3, 4]))`?"
    kind: single
    options: ["[1, 2]", "[3, 4]", "[True, True]", "[False, False, True, True]"]
    correct: [1]
    explain: "filter keeps the items for which the function returns a truthy value."
  - q: "When is a normal def function better than a lambda?"
    kind: single
    options: ["Never", "When the logic needs several steps or a descriptive name", "Only for numbers"]
    correct: [1]
    explain: "Lambdas are for tiny, throwaway functions; anything longer reads better as def."
---
Sometimes you need a tiny function for just one moment: "sort these students **by score**", "find the product with the **lowest price**". Writing a full `def` block, with a name you will never use again, feels heavy. Python offers **lambda functions** for exactly this: small, unnamed functions written in a single line. They are not more powerful than normal functions, just more compact, and they appear all over real code, especially with sorting and data tools like Pandas.

## Writing a lambda

The form is `lambda parameters: expression`. The value of the expression is returned automatically; there is no `return` keyword:

```python
double = lambda x: x * 2
add = lambda a, b: a + b
print(double(21))
print(add(3, 4))
```

```text
42
7
```

These two lambdas behave exactly like:

```python
def double(x):
    return x * 2

def add(a, b):
    return a + b

print(double(21), add(3, 4))
```

```text
42 7
```

Assigning a lambda to a name, as in the first example, is legal but considered poor style: if you want a name, use `def`. Lambdas shine when you pass them **directly** to another function, as the rest of this page shows.

## A lambda has one expression

The body must be a single **expression** (something that produces a value). You cannot put statements such as loops, `if` blocks or assignments inside. A conditional expression is allowed, because it is an expression:

```python
label = lambda score: "pass" if score >= 50 else "fail"
print(label(72), label(31))
```

```text
pass fail
```

## Sorting with a key

The most common use of lambdas is the `key` argument of `sorted()`, `list.sort()`, `min()` and `max()`. The key function is applied to each item, and the items are compared by the results:

```python
students = [("Hina", 88), ("Omar", 72), ("Lina", 95), ("Ali", 72)]
by_score = sorted(students, key=lambda s: s[1])
print(by_score)
by_score_desc = sorted(students, key=lambda s: s[1], reverse=True)
print(by_score_desc[0])
```

```text
[('Omar', 72), ('Ali', 72), ('Hina', 88), ('Lina', 95)]
('Lina', 95)
```

The key can return a **tuple** to sort by several things at once. Here: highest score first, then name alphabetically for ties:

```python
students = [("Hina", 88), ("Omar", 72), ("Lina", 95), ("Ali", 72)]
ranked = sorted(students, key=lambda s: (-s[1], s[0]))
for name, score in ranked:
    print(name, score)
```

```text
Lina 95
Hina 88
Ali 72
Omar 72
```

The minus sign reverses the score order while keeping names in normal order.

Sorting a list of dictionaries works the same way:

```python
products = [
    {"name": "Pen", "price": 1.5},
    {"name": "Bag", "price": 25.0},
    {"name": "Book", "price": 12.0},
]
cheapest = min(products, key=lambda p: p["price"])
print(cheapest["name"])
print([p["name"] for p in sorted(products, key=lambda p: p["price"])])
```

```text
Pen
['Pen', 'Book', 'Bag']
```

## map(): apply a function to every item

`map(function, collection)` applies a function to each item and gives back the results lazily (wrap it in `list()` to see them):

```python
prices = [100, 250, 80]
with_tax = list(map(lambda p: round(p * 1.17, 2), prices))
print(with_tax)
names = list(map(str.title, ["amina", "bilal"]))
print(names)
```

```text
[117.0, 292.5, 93.6]
['Amina', 'Bilal']
```

The second example passes an existing method, `str.title`, instead of a lambda; any function works.

## filter(): keep matching items

`filter(function, collection)` keeps the items for which the function returns a truthy value:

```python
marks = [45, 82, 67, 39, 90]
passed = list(filter(lambda m: m >= 50, marks))
print(passed)
```

```text
[82, 67, 90]
```

## Lambdas or comprehensions?

`map` and `filter` with lambdas do the same job as list comprehensions. Most Python programmers find comprehensions easier to read:

```python
marks = [45, 82, 67, 39, 90]
print([m + 5 for m in marks if m >= 50])
print(list(map(lambda m: m + 5, filter(lambda m: m >= 50, marks))))
```

```text
[87, 72, 95]
[87, 72, 95]
```

Both lines give the same result; the first is clearly easier to read. Use comprehensions for transforming and filtering, and keep lambdas for `key=` arguments and for libraries that ask you for a function.

## Functions that return functions

A lambda can capture values from the function that creates it. This lets you build families of related functions:

```python
def make_discount(percent):
    return lambda price: round(price * (1 - percent / 100), 2)

student_price = make_discount(20)
staff_price = make_discount(35)
print(student_price(100), staff_price(100))
```

```text
80.0 65.0
```

Each returned lambda remembers its own `percent`. This idea, called a **closure**, comes back on the decorators page.

## Lambdas in data work

Libraries often take small functions as arguments. You will write lines like these in the Pandas course:

```python
rows = [{"city": "Lahore", "temp": 31}, {"city": "Murree", "temp": 14}]
hot = [r["city"] for r in rows if r["temp"] > 25]
labels = list(map(lambda r: f"{r['city']} ({r['temp']}°C)", rows))
print(hot)
print(labels)
```

```text
['Lahore']
['Lahore (31°C)', 'Murree (14°C)']
```

## Common mistakes

- **Trying to write statements in a lambda**, such as `lambda x: print(x); return x`. Use `def` for anything that needs more than one expression.
- **Writing `return` inside a lambda.** The expression's value is returned automatically.
- **Giving lambdas names** with `=`. If it deserves a name, write a `def` function with a docstring.
- **Forgetting that `map` and `filter` are lazy.** Printing them shows an object; wrap them in `list()`.

## Summary

- `lambda params: expression` creates a small unnamed function that returns the expression.
- Lambdas are best passed directly to other functions, especially as `key=` for `sorted`, `min` and `max`.
- A key can return a tuple to sort by several fields.
- `map` applies a function to every item; `filter` keeps items that pass a test; comprehensions are usually clearer.
- Use `def` for anything longer than one simple expression.
