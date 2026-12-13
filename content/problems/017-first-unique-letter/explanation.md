## What the problem asks

Look for the earliest character whose total count in the whole text is 1, and return where it is.

## The idea: two passes

You cannot know whether a character is unique until you have seen the **whole** text (a later copy may appear). So:

1. **First pass:** count every character in a dictionary.
2. **Second pass:** walk the text again from the start and return the first index whose character has count 1.

## Walk through an example

`"swiss"` → counts `{s: 3, w: 1, i: 1}`. Second pass: index 0 is `s` (3, skip), index 1 is `w` (1) → return **1**.

## Common mistakes

- Returning the character instead of its index.
- Using `text.count(ch)` inside the loop: correct, but it re-reads the whole text for every character, so it is O(n²).
- Returning the first character with count 1 from the **dictionary** order: that happens to work in Python 3.7+, but walking the text is clearer and does not depend on dictionary order.

## Full solution

```python
def first_unique(text):
    counts = {}
    for ch in text:
        counts[ch] = counts.get(ch, 0) + 1
    for i, ch in enumerate(text):
        if counts[ch] == 1:
            return i
    return -1
```

## How fast is it?

- **Time:** O(n): two passes over the text.
- **Extra memory:** O(k) for k different characters.
