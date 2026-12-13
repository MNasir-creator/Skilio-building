## What the problem asks

For every character, the note must not need more copies than the magazine has.

## The idea: count, then spend

1. Count each character of the magazine: that is our "stock".
2. Go through the note. For each character, if the stock is 0 we cannot build the note. Otherwise use one.

## Walk through an example

`note = "aa"`, `magazine = "ab"` → stock `{a: 1, b: 1}`. First `a`: stock → 0. Second `a`: stock is 0 → **False**.

## Good to know

`collections.Counter` can subtract counts: `Counter(note) - Counter(magazine)` keeps only characters the note needs **more** of. If that is empty, the note can be built.

## Common mistakes

- Checking `ch in magazine` only: `"aa"` from `"ab"` would pass even though there is only one `a`.
- Removing characters with `magazine.replace(ch, "", 1)` in a loop: correct but slow (a new string each time).

## Full solution

```python
def can_build(note, magazine):
    available = {}
    for ch in magazine:
        available[ch] = available.get(ch, 0) + 1
    for ch in note:
        if available.get(ch, 0) == 0:
            return False
        available[ch] -= 1
    return True
```

## How fast is it?

- **Time:** O(n + m) for a note of n and a magazine of m characters.
- **Extra memory:** O(k) for k different characters.
