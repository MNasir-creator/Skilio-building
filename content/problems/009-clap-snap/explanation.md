## What the problem asks

For each number from 1 to n we decide what to say. A number can match the "3" rule, the "5" rule, both, or neither.

## The idea

Build the word piece by piece:

- start with an empty word,
- add `"Clap"` if the number divides by 3,
- add `"Snap"` if it divides by 5.

If both rules apply, the word becomes `"ClapSnap"` automatically, so we never need a separate "divisible by 15" check. If the word is still empty, say the number.

`a % b == 0` means "a divides evenly by b" (the remainder is zero).

## Step by step

1. Loop `i` from 1 to `n` (that is `range(1, n + 1)`, because `range` stops before its end).
2. Build `word` with the two `if` checks.
3. `word or str(i)` gives `word` when it is not empty, otherwise the number as text.

## Walk through an example

For `i = 15`: `15 % 3 == 0` adds `"Clap"`, `15 % 5 == 0` adds `"Snap"` → `"ClapSnap"`. For `i = 7`: nothing added → `"7"`.

## Common mistakes

- Using `if / elif / elif` with the "3" test first: 15 would only give `"Clap"`. If you use `elif`, test for 15 **first**.
- `range(n)` starts at 0 and stops at n-1, which is off by one.
- Putting numbers (`7`) instead of strings (`"7"`) in the list.

## Full solution

```python
def clap_snap(n):
    said = []
    for i in range(1, n + 1):
        word = ""
        if i % 3 == 0:
            word += "Clap"
        if i % 5 == 0:
            word += "Snap"
        said.append(word or str(i))
    return said
```

## How fast is it?

- **Time:** O(n): one step per number.
- **Extra memory:** O(n) for the result list.
