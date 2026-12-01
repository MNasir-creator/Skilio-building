---
title: Python recursion
summary: Functions that call themselves - base cases, recursive cases, working with nested data, and the limits of recursion.
chapter: Functions
minutes: 10
quiz:
  - q: "What is a base case?"
    kind: single
    options: ["The first line of a function", "The condition where a recursive function stops calling itself", "A class that others inherit from"]
    correct: [1]
    explain: "Without a base case, the function would call itself forever."
  - q: "What does this return? `def f(n): return 1 if n == 0 else n * f(n - 1)` called as `f(4)`"
    kind: single
    options: ["4", "10", "24", "16"]
    correct: [2]
    explain: "f(4) = 4 * 3 * 2 * 1 = 24 (the factorial)."
  - q: "What error do you get when recursion goes too deep?"
    kind: single
    options: ["IndexError", "RecursionError", "MemoryError only"]
    correct: [1]
    explain: "Python stops at about 1000 levels with RecursionError: maximum recursion depth exceeded."
  - q: "Which kind of problem is recursion especially good for?"
    kind: single
    options: ["Adding two numbers", "Nested structures such as folders inside folders", "Printing a single line"]
    correct: [1]
    explain: "Recursion matches data that contains smaller copies of itself."
  - q: "What does `functools.lru_cache` do for a recursive function?"
    kind: single
    options: ["Makes it run in parallel", "Remembers results so repeated calls are instant", "Removes the base case"]
    correct: [1]
    explain: "Caching (memoisation) avoids computing the same values again and again."
---
A **recursive** function is a function that calls itself. That sounds like it would go on forever, and it would, unless the function also has a way to stop. Recursion is a natural fit for problems that contain smaller versions of themselves: folders inside folders, comments with replies to replies, a family tree, or a maths rule like "the factorial of 5 is 5 times the factorial of 4". You will not use recursion every day, but it is a classic topic in interviews and an elegant tool for nested data.

## Two parts: base case and recursive case

Every recursive function needs:

1. A **base case**: a simple input where the answer is known, so the function returns without calling itself.
2. A **recursive case**: the function calls itself with a **smaller** or simpler input, moving towards the base case.

A countdown shows both:

```python
def countdown(n):
    if n == 0:                 # base case
        print("Lift off!")
        return
    print(n)
    countdown(n - 1)           # recursive case: a smaller n

countdown(3)
```

```text
3
2
1
Lift off!
```

## Returning values: the factorial

The factorial of n (written n!) is `n × (n-1) × ... × 1`, and `0!` is 1. Notice the self-similar rule: `n! = n × (n-1)!`. That translates directly into code:

```python
def factorial(n):
    if n == 0:
        return 1
    return n * factorial(n - 1)

print(factorial(5))
print(factorial(10))
```

```text
120
3628800
```

Here is how Python works out `factorial(4)`. Each call waits for the one below it:

```text
factorial(4) = 4 * factorial(3)
             = 4 * 3 * factorial(2)
             = 4 * 3 * 2 * factorial(1)
             = 4 * 3 * 2 * 1 * factorial(0)
             = 4 * 3 * 2 * 1 * 1
             = 24
```

The calls pile up on what is called the **call stack**, then the results are multiplied together on the way back.

## Recursion on lists

A list is "its first item plus the rest of the list". That makes many list functions recursive by nature:

```python
def total(items):
    if not items:              # base case: an empty list sums to 0
        return 0
    return items[0] + total(items[1:])

print(total([4, 8, 15, 16]))
```

```text
43
```

This is a good way to understand recursion, though in practice you would just use `sum()`.

## Where recursion really helps: nested data

Recursion shines when data is **nested to an unknown depth**. Flattening a list of lists of lists is awkward with loops but short with recursion:

```python
def flatten(items):
    result = []
    for item in items:
        if isinstance(item, list):
            result.extend(flatten(item))   # handle the inner list the same way
        else:
            result.append(item)
    return result

print(flatten([1, [2, 3], [4, [5, [6]]], 7]))
```

```text
[1, 2, 3, 4, 5, 6, 7]
```

The same idea walks through a folder structure, here stored as nested dictionaries (folders) and numbers (file sizes):

```python
folders = {
    "docs": {"cv.pdf": 120, "letters": {"a.txt": 4, "b.txt": 6}},
    "photos": {"trip.jpg": 2500},
    "notes.txt": 2,
}

def folder_size(folder):
    size = 0
    for name, content in folder.items():
        if isinstance(content, dict):
            size += folder_size(content)
        else:
            size += content
    return size

print(folder_size(folders))
print(folder_size(folders["docs"]))
```

```text
2632
130
```

Whatever the depth, the function treats every folder the same way.

## The limits of recursion

Every call takes memory on the call stack. Python limits the depth to about 1000 calls, to protect your computer. Forgetting the base case, or not making progress towards it, hits that limit:

```python-error
def forever(n):
    return forever(n + 1)

forever(0)
# RecursionError: maximum recursion depth exceeded
```

For simple counting and summing, a loop is usually faster and has no depth limit. Use recursion when it makes the code clearly simpler, typically for nested or branching structures.

## Slow recursion and caching

The Fibonacci numbers (0, 1, 1, 2, 3, 5, 8, ...) are defined recursively: each number is the sum of the two before it. The direct translation is correct but very slow, because it calculates the same values again and again:

```python
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print([fib(n) for n in range(10)])
```

```text
[0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
```

`fib(30)` already makes over a million calls. The fix is **memoisation**: remember results that were already calculated. Python provides it as a decorator (decorators have their own page later):

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(80))
```

```text
23416728348467685
```

With the cache, each value is computed only once, so even `fib(80)` is instant.

## Thinking recursively

When you try to solve a problem recursively, ask:

1. What is the **simplest** version of this problem, where I know the answer straight away? That is the base case.
2. If I could solve a **slightly smaller** version, how would I use it to solve this one? That is the recursive case.
3. Does every call get closer to the base case?

If you can answer all three, the code almost writes itself.

## Common mistakes

- **No base case**, or a base case that is never reached: `RecursionError`.
- **Not returning the recursive result.** `factorial(n - 1)` on its own line throws the result away; write `return n * factorial(n - 1)`.
- **Using recursion for very long lists**, which can exceed the depth limit; use a loop.
- **Recomputing the same values** in branching recursion; add `lru_cache`.

## Summary

- A recursive function calls itself on a smaller input until it reaches a base case.
- Every recursive function needs a base case and a recursive case that makes progress.
- Recursion is ideal for nested structures such as folders, trees and nested lists.
- Python limits recursion depth to about 1000; loops are better for simple repetition.
- `functools.lru_cache` remembers results and makes repeated recursive calls fast.
