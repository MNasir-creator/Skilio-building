## What the problem asks

This is a simple kind of compression called *run-length encoding*. Runs of the same character become `character + count`. If that does not save space, keep the original.

## The idea

Walk through the text remembering the current run: which character it is (`run_char`) and how long it is (`run_len`).

1. If the next character is the same, the run gets longer.
2. If it is different, the run is over: write `run_char` + `run_len`, and start a new run.
3. After the loop, write the **last** run (it never meets a "different" character).
4. Compare lengths and return the shorter text (the original if they are equal).

## Walk through an example

`"aaabccccd"` → runs: `a×3`, `b×1`, `c×4`, `d×1` → `"a3b1c4d1"` (8 characters) is shorter than 9 → return it.

## Common mistakes

- Forgetting to add the final run after the loop.
- Counting each letter in the whole text instead of runs: `"aabaa"` is `"a2b1a2"`, not `"a4b1"`.
- Returning the squashed text when it has the **same** length (the task says "not shorter" → keep the original).
- Counts of 10 or more are several digits (`"a12"`), which f-strings handle for you.

## Full solution

```python
def squash(text):
    if not text:
        return text
    parts = []
    run_char, run_len = text[0], 1
    for ch in text[1:]:
        if ch == run_char:
            run_len += 1
        else:
            parts.append(f"{run_char}{run_len}")
            run_char, run_len = ch, 1
    parts.append(f"{run_char}{run_len}")
    squashed = "".join(parts)
    return squashed if len(squashed) < len(text) else text
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(n) for the result.
