## What the problem asks

Among all runs of consecutive characters with no repeats, find the length of the longest one.

## The slow way

Start at every position and extend until a repeat appears: O(n²) or worse.

## The idea: a sliding window

Keep a "window" `text[start .. i]` that never contains a repeat. Move `i` forward one character at a time:

- If the new character `ch` is **not** in the window, the window simply grows.
- If `ch` **is** already in the window (we saw it at position `p ≥ start`), the window must drop everything up to and including `p`. So `start = p + 1`.

A dictionary `last_seen` remembers the latest position of every character, so we can jump `start` in one step.

The check `last_seen[ch] >= start` matters: a copy that is already **left** of the window does not count.

## Walk through an example

`"abba"`:

| i | ch | last_seen before | start | window | best |
| --- | --- | --- | --- | --- | --- |
| 0 | a | {} | 0 | a | 1 |
| 1 | b | {a:0} | 0 | ab | 2 |
| 2 | b | {a:0, b:1} | 2 | b | 2 |
| 3 | a | {a:0, b:2} | 2 (a at 0 is left of start) | ba | 2 |

Without the `>= start` check, `start` would jump **back** to 1 at the last step and give the wrong window `"bba"`.

## Common mistakes

- Moving `start` backwards (missing the `>= start` check).
- Returning the substring instead of its length.
- Counting a **subsequence** (characters not next to each other) instead of a substring.

## Full solution

```python
def longest_unique(text):
    last_seen = {}
    start = 0
    best = 0
    for i, ch in enumerate(text):
        if ch in last_seen and last_seen[ch] >= start:
            start = last_seen[ch] + 1
        last_seen[ch] = i
        best = max(best, i - start + 1)
    return best
```

## How fast is it?

- **Time:** O(n): each character is visited once.
- **Extra memory:** O(k) for k different characters.
