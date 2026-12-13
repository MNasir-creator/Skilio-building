In a counting game, players say the numbers from `1` to `n`, but:

- for a multiple of **3** they say `"Clap"`,
- for a multiple of **5** they say `"Snap"`,
- for a multiple of **both** 3 and 5 they say `"ClapSnap"`,
- otherwise they say the number itself, as a string.

Write `clap_snap(n)` that returns the list of what is said. If `n` is less than 1, return an empty list.

**Example**

```python
clap_snap(5)
# ["1", "2", "Clap", "4", "Snap"]
```
