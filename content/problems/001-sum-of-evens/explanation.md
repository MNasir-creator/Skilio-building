## What the problem asks

Add up only the numbers that are even.

## How to tell if a number is even

A number is even when dividing it by 2 leaves no remainder: `n % 2 == 0`. In Python this also works for negative numbers: `-4 % 2` is `0`, and `-3 % 2` is `1`.

## The idea: filter, then sum

1. Go through the list.
2. Keep the numbers where `n % 2 == 0`.
3. Add up what you kept.

Python can do all three in one line with a **generator expression** inside `sum`:

```python
sum(n for n in numbers if n % 2 == 0)
```

`sum` of nothing is `0`, so the empty list and the "no even numbers" case need no special code.

## Walk through an example

`[1, 2, 3, 4]`: 1 is odd (skip), 2 is even (total 2), 3 is odd (skip), 4 is even (total 6). Answer **6**.

## Common mistakes

- Checking `n % 2 == 1` for odd numbers and then forgetting negatives: in some other languages `-3 % 2` is `-1`. Testing for `== 0` avoids the issue.
- Summing the **positions** of even numbers instead of the numbers.

## Full solution

```python
def sum_evens(numbers):
    return sum(n for n in numbers if n % 2 == 0)
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(1).
