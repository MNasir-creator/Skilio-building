## What the problem asks

This is a careful **simulation**: no clever algorithm, but many small rules. The main skill is splitting the work into clear steps.

## Step 1: choose the words for a line

Starting at word `i`, keep adding words while they fit. With `j − i` words already on the line, adding word `j` needs `len(word)` letters plus one space for each existing word:

> `letters + len(words[j]) + (j − i) <= width`

## Step 2: decide how to space the line

- **Last line, or only one word:** join with single spaces and pad on the right.
- **Otherwise:** `spaces = width − letters` must be shared by `gaps = words − 1` gaps.
  `each, extra = divmod(spaces, gaps)`: every gap gets `each` spaces, and the **first `extra` gaps** get one more.

## Walk through an example

Width 16, line `["This", "is", "an"]`: letters = 8, spaces = 8, gaps = 2 → 4 each → `"This    is    an"`.

Line `["example", "of", "text"]`: letters = 13, spaces = 3, gaps = 2 → `each = 1`, `extra = 1` → first gap 2 spaces, second 1 → `"example  of text"`.

Last line `["justification."]` → padded: `"justification.  "`.

## Common mistakes

- Putting the extra spaces on the right instead of the left.
- Justifying the last line.
- Dividing by zero when a line has one word.
- Forgetting that the space count limits how many words fit.

## Full solution

```python
def justify(words, width):
    lines = []
    i = 0
    while i < len(words):
        j = i
        letters = 0
        while j < len(words) and letters + len(words[j]) + (j - i) <= width:
            letters += len(words[j])
            j += 1
        line = words[i:j]
        gaps = len(line) - 1
        if j == len(words) or gaps == 0:
            text = " ".join(line)
            lines.append(text + " " * (width - len(text)))
        else:
            spaces = width - letters
            each, extra = divmod(spaces, gaps)
            parts = []
            for k, word in enumerate(line[:-1]):
                parts.append(word + " " * (each + (1 if k < extra else 0)))
            parts.append(line[-1])
            lines.append("".join(parts))
        i = j
    return lines
```

## How fast is it?

- **Time:** O(total characters).
- **Extra memory:** O(total characters) for the output.
