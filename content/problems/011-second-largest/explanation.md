## What the problem asks

Find the value that would be in second place if you ranked the **different** values from largest to smallest.

## The simple way

Remove duplicates with `set`, sort from largest to smallest, take the second item:

```python
d = sorted(set(numbers), reverse=True)
return d[1] if len(d) > 1 else None
```

That is O(n log n) because of the sort.

## The one-pass way (used below)

Keep two values while walking the list: `first` (largest so far) and `second` (second largest so far). Both start as `None`, meaning "not seen yet".

For each `x`:

1. If `x` is bigger than `first` (or there is no `first` yet): the old `first` drops to second place, and `x` becomes `first`.
2. Else, if `x` is different from `first` and bigger than `second` (or there is no `second`): `x` becomes `second`.
3. Otherwise ignore `x` (it is equal to `first`, or too small).

The check `x != first` is what makes duplicates count once.

## Walk through an example

`[3, 9, 4, 9]`

| x | first | second |
| --- | --- | --- |
| 3 | 3 | None |
| 9 | 9 | 3 |
| 4 | 9 | 4 |
| 9 | 9 | 4 (equal to first, ignored) |

Answer: **4**.

## Common mistakes

- Sorting and taking `numbers[-2]` without removing duplicates: `[3, 9, 4, 9]` would give 9.
- Starting `first` and `second` at 0: lists of negative numbers break.
- Returning `first` when there is no second value instead of `None`.

## Full solution

```python
def second_largest(numbers):
    first = second = None
    for x in numbers:
        if first is None or x > first:
            if first is not None:
                second = first
            first = x
        elif x != first and (second is None or x > second):
            second = x
    return second
```

## How fast is it?

- **Time:** O(n) for the one-pass version.
- **Extra memory:** O(1).
