## What the problem asks

Every word gets a capital first letter and lowercase for the rest. The spaces must not change.

## The idea

1. Split on a **single space** with `text.split(" ")`. Unlike `split()` with no argument, this keeps empty strings between double spaces, so joining back with `" "` puts every space back where it was.
2. Fix each word: first character upper, rest lower.
3. Join with `" "`.

## Why `w[:1]` and not `w[0]`?

An empty word (from two spaces next to each other) has no `w[0]`, so `w[0]` would crash. `w[:1]` is a slice: for an empty word it is just `""`, and no error happens.

## Walk through an example

`"hello wORLD"` → `["hello", "wORLD"]` → `["Hello", "World"]` → `"Hello World"`.

`"3 little pigs"` → the first "word" is `"3"`. `"3".upper()` is still `"3"`, so it stays.

## Common mistakes

- `text.title()` looks right but treats apostrophes as word breaks: `"it's"` becomes `"It'S"`.
- `text.capitalize()` only changes the first word.
- Forgetting to lowercase the rest, so `"wORLD"` becomes `"WORLD"`.

## Full solution

```python
def capitalise_words(text):
    words = text.split(" ")
    fixed = [w[:1].upper() + w[1:].lower() for w in words]
    return " ".join(fixed)
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(n) for the new string.
