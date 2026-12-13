## What the problem asks

Find the longest word, ignoring punctuation stuck to it, and pick the first one on a tie.

## The idea

1. `sentence.split()` gives the words.
2. `raw.strip(".,!?")` removes those characters from both ends of a word (but not from the middle).
3. Keep the best word so far. Replace it **only if the new word is strictly longer** (`>`, not `>=`). That way, on a tie, the earlier word stays.

## Walk through an example

`"I love programming!"` → `"I"` (best = I), `"love"` (best = love), `"programming!"` → strip → `"programming"` (best).

`"cat dog bat"`: all length 3; only `"cat"` is ever stored because the others are not strictly longer.

## Common mistakes

- Using `>=`: you get the **last** longest word.
- `max(words, key=len)` returns the first longest word too, which is a fine shortcut, but you must strip the punctuation first.
- Forgetting the punctuation, so `"programming!"` (12 characters) wins over a real 12-letter word that appears earlier.

## Full solution

```python
def longest_word(sentence):
    best = ""
    for raw in sentence.split():
        word = raw.strip(".,!?")
        if len(word) > len(best):
            best = word
    return best
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(n) for the list of words.
