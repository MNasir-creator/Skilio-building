---
title: Python operators in depth
summary: Assignment shortcuts, membership with in, identity with is, operator precedence and operators on text and lists.
chapter: Operators
minutes: 11
quiz:
  - q: "After `x = 10` and `x //= 3`, what is x?"
    kind: single
    options: ["3.33", "3", "1", "30"]
    correct: [1]
    explain: "x //= 3 means x = x // 3, which is 3."
  - q: "What is `\"py\" in \"python\"`?"
    kind: single
    options: ["True", "False"]
    correct: [0]
    explain: "in checks whether the text appears inside the other string."
  - q: "Which operator should you use to check whether a value is None?"
    kind: single
    options: ["==", "is", "in", "="]
    correct: [1]
    explain: "Use `value is None`. is checks identity, and there is only one None object."
  - q: "What is `2 + 3 * 2 ** 2`?"
    kind: single
    options: ["14", "100", "36", "20"]
    correct: [0]
    explain: "Power first (2**2 = 4), then multiply (3*4 = 12), then add: 2 + 12 = 14."
  - q: "What is `[1, 2] * 2`?"
    kind: single
    options: ["[2, 4]", "[1, 2, 1, 2]", "An error", "[1, 2, 2]"]
    correct: [1]
    explain: "* repeats a list: the items appear twice."
---
An **operator** is a symbol or word that does something with values: `+` adds, `==` compares, `and` combines conditions. You have already used the most important ones. This page fills in the rest of the picture: shortcuts for updating variables, checking membership and identity, how Python decides which operator goes first, and how the same operator can mean different things for numbers, text and lists. Knowing these makes your code shorter and your reading of other people's code faster.

## Operator groups

| Group | Operators |
|---|---|
| Arithmetic | `+ - * / // % **` |
| Assignment | `= += -= *= /= //= %= **=` |
| Comparison | `== != < > <= >=` |
| Logical | `and or not` |
| Membership | `in`, `not in` |
| Identity | `is`, `is not` |

The arithmetic and comparison operators have their own pages. Here we focus on the others.

## Assignment shortcuts

Updating a variable based on its current value is so common that Python has a short form for every arithmetic operator:

```python
balance = 100
balance += 50    # balance = balance + 50
balance -= 30    # balance = balance - 30
balance *= 2     # balance = balance * 2
print(balance)
balance /= 4     # always gives a float
print(balance)
```

```text
240
60.0
```

```python
seconds = 3725
seconds %= 3600     # keep the remainder after full hours
print(seconds)
minutes = seconds // 60
minutes **= 2
print(minutes)
```

```text
125
4
```

The shortcuts also work for text and lists, which makes building up results easy:

```python
message = "Hello"
message += ", world"
print(message)

shopping = ["milk"]
shopping += ["bread", "eggs"]
print(shopping)
```

```text
Hello, world
['milk', 'bread', 'eggs']
```

## Membership: in and not in

`in` asks "is this value inside that collection?" It works with strings, lists, tuples, sets and dictionaries:

```python
print("data" in "data science")
print(3 in [1, 2, 3])
print("Lahore" in ("Karachi", "Lahore"))
print("blue" not in {"red", "green"})
```

```text
True
True
True
True
```

With a dictionary, `in` checks the **keys**, not the values:

```python
stock = {"apples": 12, "pears": 0}
print("pears" in stock)
print(12 in stock)
print(12 in stock.values())
```

```text
True
False
True
```

`in` often replaces several `or` comparisons and reads much better:

```python
day = "Sat"
is_weekend = day in ("Sat", "Sun")
print(is_weekend)
```

```text
True
```

## Identity: is and is not

`==` asks "do these have the same **value**?" `is` asks "are these the **same object** in memory?" Two different lists can hold equal values without being the same list:

```python
a = [1, 2, 3]
b = [1, 2, 3]
c = a
print(a == b)
print(a is b)
print(a is c)
```

```text
True
False
True
```

`c = a` does not copy the list; it gives the same list a second name. That is why changing `c` would also change `a`. The lists page returns to this idea.

In everyday code, use `is` for one job only: comparing with `None` (and occasionally `True` or `False`):

```python
result = None
if result is None:
    print("No result yet")
```

```text
No result yet
```

Do not use `is` to compare numbers or strings. It may seem to work for small values because Python reuses some objects, but it is unreliable. Use `==`.

## Operator precedence

When an expression has several operators, Python follows an order of **precedence**, from highest to lowest:

1. Brackets `( )`
2. Power `**`
3. Unary minus `-x`
4. `* / // %`
5. `+ -`
6. Comparisons, `in`, `is`
7. `not`
8. `and`
9. `or`

```python
print(2 + 3 * 2 ** 2)
print((2 + 3) * 2 ** 2)
print(-2 ** 2)
print((-2) ** 2)
```

```text
14
20
-4
4
```

The third line surprises many people: `**` is applied before the minus sign, so `-2 ** 2` is `-(2 ** 2)`. Brackets make your meaning clear, so use them whenever an expression is not obvious at a glance.

Comparisons are evaluated before `and` and `or`, so this works without brackets:

```python
age = 20
member = False
print(age >= 18 and not member)
```

```text
True
```

## One operator, many meanings

The same symbol can do different jobs for different types. This is called **operator overloading**:

```python
print(3 + 4)                 # add numbers
print("3" + "4")             # join text
print([3] + [4])             # join lists
print(3 * 4)                 # multiply
print("ab" * 3)              # repeat text
print([0] * 4)               # repeat a list
```

```text
7
34
[3, 4]
12
ababab
[0, 0, 0, 0]
```

Mixing incompatible types is an error, which protects you from mistakes:

```python-error
print("Total: " + 5)
# TypeError: can only concatenate str (not "int") to str
```

Later, on the special methods page, you will see how to give your own classes support for operators like `+` and `==`.

## The walrus operator :=

Python 3.8 added `:=`, nicknamed the **walrus operator**. It assigns a value **and** uses it in the same expression. It is handy when you want to keep a result that you are also testing:

```python
words = ["python", "pandas", "numpy", "cpp"]
if (n := len(words)) > 3:
    print(f"Long list: {n} words")
```

```text
Long list: 4 words
```

You do not need it often, but you will see it in modern code.

## Common mistakes

- **Using `is` to compare values.** `x is 5` is unreliable; write `x == 5`.
- **Forgetting that `/=` makes a float.** Use `//=` for whole-number division.
- **Expecting `in` on a dictionary to search values.** It searches keys; use `.values()` for values.
- **Trusting precedence you are unsure of.** Add brackets: they cost nothing and prevent bugs.

## Summary

- Assignment shortcuts (`+=`, `-=`, `*=`, `/=`, `//=`, `%=`, `**=`) update a variable in place; they also work for text and lists.
- `in` / `not in` test membership in strings, lists, tuples, sets and dictionary keys.
- `is` / `is not` test identity; use them for `None`, and `==` for values.
- Precedence: brackets, `**`, `* / // %`, `+ -`, comparisons, `not`, `and`, `or`.
- Operators like `+` and `*` behave differently for numbers, text and lists.
