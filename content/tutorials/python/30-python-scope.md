---
title: Python variable scope
summary: Where a variable exists - local and global scope, the LEGB rule, global and nonlocal, and why functions should not depend on globals.
chapter: Functions
minutes: 10
quiz:
  - q: "A variable created inside a function is..."
    kind: single
    options: ["Visible everywhere in the program", "Local: it exists only while the function runs", "Global by default"]
    correct: [1]
    explain: "Assignments inside a function create local variables."
  - q: "What does LEGB stand for?"
    kind: single
    options: ["Local, Enclosing, Global, Built-in", "List, Element, Group, Block", "Local, External, General, Base"]
    correct: [0]
    explain: "Python looks for a name in the Local, Enclosing, Global and Built-in scopes, in that order."
  - q: "What happens here? `count = 0` then `def add(): count += 1` then `add()`"
    kind: single
    options: ["count becomes 1", "UnboundLocalError", "Nothing"]
    correct: [1]
    explain: "Assigning to count makes it local, but it is read before it has a local value."
  - q: "Which keyword lets a nested function change a variable of the enclosing function?"
    kind: single
    options: ["global", "nonlocal", "outer", "static"]
    correct: [1]
    explain: "nonlocal refers to the nearest enclosing function's variable."
  - q: "What is usually better than changing a global variable inside a function?"
    kind: single
    options: ["Using more globals", "Passing values in as arguments and returning results", "Using print()"]
    correct: [1]
    explain: "Functions that take inputs and return outputs are easier to test and reuse."
---
Every variable lives somewhere. A variable created at the top of a script can be read almost anywhere; a variable created inside a function disappears as soon as the function finishes. The region of code where a name can be used is called its **scope**. Understanding scope explains a whole family of confusing errors, and it leads to one of the most important habits in programming: functions should get their information from their arguments and give results back with `return`.

## Local variables

A variable that is assigned **inside** a function is **local** to that function. It is created when the function runs and is gone when it returns. Code outside cannot see it:

```python-error
def calculate():
    result = 6 * 7
    return result

calculate()
print(result)
# NameError: name 'result' is not defined
```

The fix is not to make `result` visible, but to use the **returned value**:

```python
def calculate():
    result = 6 * 7
    return result

answer = calculate()
print(answer)
```

```text
42
```

Parameters are local variables too. Each call of a function gets a fresh, private set of local variables, so two calls never interfere with each other.

## Same name, different variables

A local variable can have the same name as a variable outside. They are completely separate:

```python
name = "outside"

def show():
    name = "inside"
    print("In the function:", name)

show()
print("After the function:", name)
```

```text
In the function: inside
After the function: outside
```

Assigning `name = "inside"` in the function created a **new local** variable. The outer `name` was never touched.

## Global variables

A variable assigned at the top level of a file (outside all functions) is **global**. Functions can **read** global variables:

```python
TAX_RATE = 0.17

def with_tax(price):
    return round(price * (1 + TAX_RATE), 2)

print(with_tax(200))
```

```text
234.0
```

Reading a global **constant** like this is fine and common. The capital letters signal that it is not meant to change.

## The LEGB rule

When Python sees a name, it looks for it in four places, in this order, and uses the first one it finds:

1. **L**ocal: inside the current function.
2. **E**nclosing: inside any function that contains this one.
3. **G**lobal: at the top level of the file.
4. **B**uilt-in: Python's own names, such as `print`, `len` and `max`.

```python
x = "global"

def outer():
    x = "enclosing"
    def inner():
        print(x)        # not local, so Python finds the enclosing x
    inner()

outer()
print(len("abc"))       # len is found in the built-in scope
```

```text
enclosing
3
```

This rule also explains why naming your own variable `list` or `max` is a bad idea: your global name is found **before** the built-in one, which hides it.

```python-error
max = 10
print(max(3, 7))
# TypeError: 'int' object is not callable
```

## Changing a global: the UnboundLocalError

Reading a global works, but **assigning** to it inside a function does not do what beginners expect:

```python-error
count = 0

def add_one():
    count += 1

add_one()
# UnboundLocalError: cannot access local variable 'count' where it is not associated with a value
```

Because `count` is assigned inside the function, Python treats it as **local** for the whole function. Then `count += 1` tries to read the local `count` before it has a value.

### The global keyword

`global` tells Python that a name in the function refers to the global variable:

```python
count = 0

def add_one():
    global count
    count += 1

add_one()
add_one()
print(count)
```

```text
2
```

It works, but use it sparingly. Functions that silently change globals are hard to test and to reason about: you cannot understand them without knowing the state of the whole program. The better design is usually to pass the value in and return the new value:

```python
def add_one(count):
    return count + 1

count = 0
count = add_one(count)
count = add_one(count)
print(count)
```

```text
2
```

Now `add_one` depends only on its argument, so it does the same thing every time it is given the same input. Such functions are called **pure functions**, and they are the easiest kind to test.

## nonlocal: changing an enclosing variable

When a function is defined inside another function, the inner one can read the outer one's variables. To **change** one of them, use `nonlocal`:

```python
def make_counter():
    count = 0
    def increase():
        nonlocal count
        count += 1
        return count
    return increase

counter = make_counter()
print(counter())
print(counter())
print(counter())
```

```text
1
2
3
```

The inner function keeps access to `count` even after `make_counter` has returned. This combination (an inner function remembering outer variables) is called a **closure**. You will use the same idea for decorators later; for keeping state, a class is often clearer.

## Loops and if blocks do not create scope

Unlike some languages, Python does **not** create a new scope for `if`, `for` or `while` blocks. A variable assigned in a loop is still available after it:

```python
for i in range(3):
    last_square = i * i
print(i, last_square)
```

```text
2 4
```

Only functions (and classes and modules) create new scopes. List comprehensions are the exception: their loop variable stays inside the comprehension.

## Common mistakes

- **Trying to use a function's local variable outside it.** Return the value instead.
- **Assigning to a global inside a function without `global`**, which gives `UnboundLocalError`.
- **Overusing `global`.** Pass values in and return results.
- **Shadowing built-ins** by naming variables `list`, `dict`, `str`, `max` or `sum`.

## Summary

- Variables assigned in a function are local and exist only during that call.
- Top-level variables are global; functions can read them, and should mostly read only constants.
- Python finds names with the LEGB rule: Local, Enclosing, Global, Built-in.
- Assigning to a name in a function makes it local; `global` and `nonlocal` change that.
- Prefer functions that take arguments and return values over functions that change globals.
