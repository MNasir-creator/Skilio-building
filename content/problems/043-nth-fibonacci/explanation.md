## What the problem asks

Return a number from the Fibonacci sequence, for `n` up to 78.

## Why the textbook recursion is too slow

```python
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
```

This is a correct definition, but `fib(n - 1)` and `fib(n - 2)` both recompute the same smaller values again and again. The number of calls grows like 1.6ⁿ: for `n = 50` that is billions of calls.

## The idea: walk forwards with two variables

Keep only the last two numbers, `a` and `b`. Each step moves them one place forward: the new pair is `(b, a + b)`.

Python's `a, b = b, a + b` computes the right-hand side **first**, so both values update together without a temporary variable.

## Walk through an example

| step | a | b |
| --- | --- | --- |
| start | 0 | 1 |
| 1 | 1 | 1 |
| 2 | 1 | 2 |
| 3 | 2 | 3 |
| 4 | 3 | 5 |
| 5 | 5 | 8 |
| 6 | **8** | 13 |

After 6 steps, `a = 8 = fib(6)`.

## Good to know

`fib(78)` is 8,944,394,323,791,464, which still fits exactly in a 64-bit number. (Python integers have no size limit at all, so the same loop works for `fib(1000)` too.) Other speed-ups exist (memoisation with `functools.cache`, or matrix power in O(log n)), but this loop is simple and fast.

## Common mistakes

- Off-by-one: returning `b` instead of `a` gives `fib(n + 1)`.
- Updating `a` and `b` in two separate lines, which uses the already-changed `a`.

## Full solution

```python
def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a
```

## How fast is it?

- **Time:** O(n) additions.
- **Extra memory:** O(1) variables (the numbers themselves grow in size).
