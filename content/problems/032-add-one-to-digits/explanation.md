## What the problem asks

Do "+ 1" the way you learned at school: start from the last digit and carry when a digit goes past 9.

## The idea

Walk from the **last** digit to the first:

- If the digit is less than 9, add 1 to it and you are done: no carry.
- If it is 9, it becomes 0 and the 1 carries to the digit on its left.

If every digit was 9 (like `[9, 9]`), they all become 0 and we still have a carry, so we put a new `1` in front: `[1, 0, 0]`.

## Walk through an example

`[1, 2, 9]`: last digit 9 → 0, carry. Next digit 2 → 3, stop. Result `[1, 3, 0]`.

## Common mistakes

- Only changing the last digit: `[1, 2, 9]` would become `[1, 2, 10]`.
- Forgetting the "all nines" case, so `[9, 9]` becomes `[0, 0]`.
- Changing the input list in place when the caller may still need it (we copy it first).

Converting to an int (`int("129") + 1`) also works in Python, because Python integers can be huge. The digit-by-digit way is what the problem is really practising, and it works in any language.

## Full solution

```python
def plus_one(digits):
    result = list(digits)
    i = len(result) - 1
    while i >= 0:
        if result[i] < 9:
            result[i] += 1
            return result
        result[i] = 0
        i -= 1
    return [1] + result
```

## How fast is it?

- **Time:** O(n) in the worst case (all nines), usually O(1).
- **Extra memory:** O(n) for the copy.
