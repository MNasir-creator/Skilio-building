## What the problem asks

Keep the non-zero numbers in their order at the front, and put all zeros at the back.

## The easy way

`[x for x in numbers if x != 0] + [0] * numbers.count(0)` builds a new list. Correct, but it uses a second list.

## The in-place idea: a "write" position

Keep a position `write` that says "the next non-zero number goes here". Walk through the list:

1. When you meet a non-zero number, copy it to `numbers[write]` and move `write` forward.
2. After the walk, everything before `write` is the non-zero numbers in order.
3. Fill the rest of the list (from `write` to the end) with zeros.

Because `write` never gets ahead of the reading position, we never overwrite a number we still need to read.

## Walk through an example

`[0, 1, 0, 3, 12]`

| read x | action | list | write |
| --- | --- | --- | --- |
| 0 | skip | [0, 1, 0, 3, 12] | 0 |
| 1 | numbers[0] = 1 | [1, 1, 0, 3, 12] | 1 |
| 0 | skip | | 1 |
| 3 | numbers[1] = 3 | [1, 3, 0, 3, 12] | 2 |
| 12 | numbers[2] = 12 | [1, 3, 12, 3, 12] | 3 |
| fill | positions 3, 4 = 0 | [1, 3, 12, 0, 0] | |

## Common mistakes

- Removing zeros with `numbers.remove(0)` inside a loop over the same list: items get skipped.
- Sorting: that changes the order of the non-zero numbers.

## Full solution

```python
def zeros_to_end(numbers):
    write = 0
    for x in numbers:
        if x != 0:
            numbers[write] = x
            write += 1
    for i in range(write, len(numbers)):
        numbers[i] = 0
    return numbers
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(1) extra memory (in place).
