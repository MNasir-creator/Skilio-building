## What the problem asks

Go through the text and count the characters that are vowels, whatever their case.

## The idea

Keep the ten vowel characters (five lowercase, five uppercase) in a **set**. Checking `ch in some_set` is very fast, much faster than checking a long list. Then count every character that is in the set.

## Step by step

1. `vowels = set("aeiouAEIOU")` builds the set of vowel characters.
2. Loop over each character `ch` of `text`.
3. Add 1 to the count when `ch in vowels`.

The one-line form `sum(1 for ch in text if ch in vowels)` does the same as a loop with a counter.

## Walk through an example

`"Hello World"` → `H` no, `e` **yes** (1), `l` no, `l` no, `o` **yes** (2), space no, `W` no, `o` **yes** (3), `r`, `l`, `d` no. Answer: **3**.

## Common mistakes

- Only checking lowercase, so `"AEIOU"` gives 0.
- Counting `y`.
- Using `text.count("a") + text.count("e") + ...`. It works, but you must remember all ten characters, and it reads the text ten times.

## Full solution

```python
def count_vowels(text):
    vowels = set("aeiouAEIOU")
    return sum(1 for ch in text if ch in vowels)
```

## How fast is it?

- **Time:** O(n) for a text of length n.
- **Extra memory:** O(1): the vowel set always has 10 items.
