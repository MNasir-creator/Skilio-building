Write `squash(text)` that replaces every run of the same character with that character followed by how many times it repeats: `"aaabcc"` becomes `"a3b1c2"`.

If the squashed text is **not shorter** than the original, return the original text instead.

**Example**

```python
squash("aaabccccd")  # "a3b1c4d1"  (8 characters instead of 9)
squash("abc")        # "abc"       ("a1b1c1" would be longer)
```
