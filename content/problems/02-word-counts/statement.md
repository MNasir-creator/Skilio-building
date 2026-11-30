Write a function `word_counts(text)` that returns a dictionary mapping each word to the number of times it appears.

- Ignore case: `"The"` and `"the"` are the same word. Use lowercase keys.
- A word is a run of letters `a`–`z`. Everything else (spaces, digits, punctuation) separates words.
- Text with no words gives `{}`.

**Example**

```python
word_counts("The cat saw the dog.")
# {"the": 2, "cat": 1, "saw": 1, "dog": 1}
```
