Write `follows_pattern(pattern, sentence)` that returns `True` if the words of `sentence` (separated by single spaces) follow `pattern`:

- each letter of the pattern stands for exactly one word,
- each word is used by exactly one letter,
- the number of words equals the number of letters.

**Example**

```python
follows_pattern("abba", "dog cat cat dog")   # True
follows_pattern("abba", "dog cat cat fish")  # False
follows_pattern("aaaa", "dog cat cat dog")   # False
```
