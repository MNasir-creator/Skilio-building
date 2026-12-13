An unknown language uses lowercase English letters in a **different order**. You get `words`, a list sorted by the rules of that language.

Write `alphabet_order(words)` that returns a string containing **every letter that appears in the words**, in an order consistent with the list.

- If several orders fit, choose the one that is smallest in normal (English) alphabetical order: whenever more than one letter could come next, take the earliest English letter.
- If the list is impossible (it contradicts itself, or a word comes after its own longer version, like `"abc"` before `"ab"`), return `""`.

**Example**

```python
alphabet_order(["wrt", "wrf", "er", "ett", "rftt"])  # "wertf"
alphabet_order(["z", "x", "z"])                      # ""
```
