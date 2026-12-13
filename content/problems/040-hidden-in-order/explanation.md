## What the problem asks

Read `big` from left to right. Can you tick off the characters of `small` one by one, in order?

## The idea: one pointer into the small word

Keep `i`, the position of the next character of `small` we are looking for. Walk through `big`:

- if the current character equals `small[i]`, we found it: move `i` forward;
- otherwise just keep reading.

If `i` reaches the end of `small`, all of its characters were found in order.

Taking the **earliest** match is always safe: matching a character as soon as possible leaves the most room for the rest.

## Walk through an example

`small = "ace"`, `big = "abcde"`: a ✓ (i = 1), b no, c ✓ (i = 2), d no, e ✓ (i = 3). `i == 3 == len("ace")` → **True**.

`small = "aec"`: a ✓, then we look for e: b, c, d, e ✓, then we look for c but `big` is finished → **False**.

## Common mistakes

- Checking only that every character of `small` is somewhere in `big` (ignores order).
- Moving through `small` when there is no match.

## Full solution

```python
def is_subsequence(small, big):
    i = 0
    for ch in big:
        if i < len(small) and small[i] == ch:
            i += 1
    return i == len(small)
```

## How fast is it?

- **Time:** O(len(big)).
- **Extra memory:** O(1).
