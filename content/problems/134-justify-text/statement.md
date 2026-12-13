Write `justify(words, width)` that lays the words out in lines of exactly `width` characters and returns the list of lines.

1. Put as many words on each line as fit with **at least one space** between words (greedy, from the start).
2. Each line except the last is **fully justified**: add spaces between words so the line is exactly `width` long. Spread the spaces as evenly as possible; if they do not divide evenly, the gaps **on the left** get one more space than the gaps on the right.
3. A line with a single word is padded with spaces on the right.
4. The **last line** is left-aligned: single spaces between words, padded with spaces on the right.

Every word is at most `width` characters long. Return `[]` for an empty list.

**Example**

```python
justify(["This", "is", "an", "example", "of", "text", "justification."], 16)
# ["This    is    an",
#  "example  of text",
#  "justification.  "]
```
