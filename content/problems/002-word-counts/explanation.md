## What the problem asks

Count how often each word appears, treating upper and lower case as the same.

## Step 1: split the text into words

The rules say a word is a run of letters `a` to `z`, and **everything else** separates words. `text.split()` is not enough: it would keep punctuation (`"dog."`) and would not split on digits.

A **regular expression** matches exactly the definition: `re.findall(r"[a-z]+", text.lower())` returns every run of one or more lowercase letters. Lowering the text first handles the "ignore case" rule.

## Step 2: count with a dictionary

For each word, add 1 to its count. `counts.get(word, 0)` returns the current count, or 0 if the word is new.

`collections.Counter(words)` does the same thing in one call. Since `Counter` is a subclass of `dict`, it is an equally good answer.

## Walk through an example

`"The cat saw the dog."` → lowercase → `"the cat saw the dog."` → words `the, cat, saw, the, dog` → `{"the": 2, "cat": 1, "saw": 1, "dog": 1}`.

## Common mistakes

- Forgetting to lowercase, so `"The"` and `"the"` are counted separately.
- Splitting on spaces only, so `"dog."` keeps its full stop.
- Treating `"don't"` as one word: by the rules here, `'` separates words, giving `don` and `t`.

## Full solution

```python
import re


def word_counts(text):
    counts = {}
    for word in re.findall(r"[a-z]+", text.lower()):
        counts[word] = counts.get(word, 0) + 1
    return counts
```

## How fast is it?

- **Time:** O(n) for a text of n characters.
- **Extra memory:** O(number of different words).
