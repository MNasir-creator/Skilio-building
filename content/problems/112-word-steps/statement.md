You want to turn `start` into `goal` by changing **one letter at a time**, and every word along the way (except `start`) must be in the list `words`.

Write `word_steps(start, goal, words)` that returns the number of words in the **shortest** chain, counting both `start` and `goal`. If it is impossible, return `0`.

All words have the same length and use lowercase letters.

**Example**

```python
word_steps("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"])
# 5   (hit → hot → dot → dog → cog)
word_steps("hit", "cog", ["hot", "dot", "dog", "lot", "log"])
# 0   (cog is not in the list)
```
