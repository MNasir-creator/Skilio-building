## What the problem asks

This is the classic "Caesar cipher": each letter is replaced by the letter `shift` places later. After `z` you start again at `a`.

## The idea: letters as numbers

`ord(ch)` gives a character's code number and `chr(n)` turns a number back into a character. Letters `a` to `z` have consecutive codes, so:

1. `ord(ch) - ord("a")` turns `a..z` into `0..25`.
2. Add the shift.
3. `% 26` wraps around: 25 + 3 = 28, and 28 % 26 = 2, which is `c`.
4. Add `ord("a")` back and use `chr`.

Python's `%` always gives a result from 0 to 25 for a positive 26, **even for negative numbers** (`-1 % 26 == 25`), so negative shifts work too.

Uppercase letters use the same steps with `"A"`. Everything else is copied unchanged.

## Walk through an example

`"y"` with shift 3: `ord("y") - ord("a") = 24`, `24 + 3 = 27`, `27 % 26 = 1` → `"b"`.

## Common mistakes

- Forgetting to wrap, so `z` turns into `}`.
- Shifting spaces and punctuation.
- Building the string with `+=` in a loop is fine for short text; collecting characters in a list and joining once is faster for long text.

## Full solution

```python
def shift_cipher(text, shift):
    out = []
    for ch in text:
        if "a" <= ch <= "z":
            out.append(chr((ord(ch) - ord("a") + shift) % 26 + ord("a")))
        elif "A" <= ch <= "Z":
            out.append(chr((ord(ch) - ord("A") + shift) % 26 + ord("A")))
        else:
            out.append(ch)
    return "".join(out)
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(n) for the output.
