## What the problem asks

A palindrome reads the same from both ends, like `"level"`. Here we only care about letters and digits, and we ignore upper and lower case. So `"Never odd, or even!"` becomes `"neveroddoreven"`, which is a palindrome.

## Two ways to solve it

**The simple way.** Build the cleaned string, then compare it with its reverse:

```python
cleaned = [c.lower() for c in text if c.isalnum()]
return cleaned == cleaned[::-1]
```

This is correct and easy to read. It uses extra memory for the cleaned copy.

**The two-pointer way (used below).** Put one pointer at the start and one at the end, and move them towards each other:

1. If the left character is not a letter or digit, skip it (move `left` right).
2. Else if the right character is not a letter or digit, skip it (move `right` left).
3. Else compare the two characters in lowercase. If they differ, it is not a palindrome.
4. If they match, move both pointers inwards.

When the pointers meet, every pair matched, so the answer is `True`. This needs no copy of the text.

## Walk through an example

`"A b,a"`: left at `A`, right at `a` → both lowercase `a`, match. Left moves to `" "` (skip), then `b`; right moves to `,` (skip), then `b`... the pointers meet → `True`.

## Common mistakes

- Forgetting to lowercase, so `"Aa"` wrongly fails.
- Removing only spaces but not punctuation like `,` or `!`.
- With pointers: comparing before skipping non-letters, or moving only one pointer after a match (an endless loop).

## Full solution

```python
def is_clean_palindrome(text):
    left, right = 0, len(text) - 1
    while left < right:
        if not text[left].isalnum():
            left += 1
        elif not text[right].isalnum():
            right -= 1
        elif text[left].lower() != text[right].lower():
            return False
        else:
            left += 1
            right -= 1
    return True
```

## How fast is it?

- **Time:** O(n): each pointer moves across the text at most once.
- **Extra memory:** O(1) extra memory for the two-pointer version.
