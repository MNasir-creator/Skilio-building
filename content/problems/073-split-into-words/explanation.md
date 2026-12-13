## What the problem asks

Can we cut the text at some points so that every piece is an allowed word?

## Why simple greedy fails

Taking the longest matching word first can go wrong: for `"aaab"`-like texts a different cut might be needed. We have to consider the choices, without repeating work.

## The idea: `ok[i]` = "the first i characters can be split"

- `ok[0] = True`: the empty beginning is trivially fine.
- `ok[end]` is `True` if there is a cut point `start` where `ok[start]` is `True` **and** `text[start:end]` is a word.

Fill `ok` from left to right; the answer is `ok[len(text)]`.

Two speed-ups:

- Put the words in a **set** for fast lookups.
- A piece can never be longer than the longest word, so `start` only needs to go back that far.

## Walk through an example

`text = "applepenapple"`, words `{apple, pen}`

- `ok[5]`: `"apple"` from 0 and `ok[0]` → True.
- `ok[8]`: `"pen"` from 5 and `ok[5]` → True.
- `ok[13]`: `"apple"` from 8 and `ok[8]` → True. Answer **True**.

For `"catsandog"`: `ok[3]` ("cat"), `ok[4]` ("cats"), `ok[7]` ("sand" from 3, or "and" from 4) are True, but no word ends exactly at 9 from a True position ("og", "dog" would need `ok[6]`) → **False**.

## Common mistakes

- Plain recursion without remembering results: it can try an exponential number of cuts.
- Forgetting `ok[0] = True`.

## Full solution

```python
def can_split(text, words):
    vocab = set(words)
    longest = max((len(w) for w in vocab), default=0)
    ok = [True] + [False] * len(text)
    for end in range(1, len(text) + 1):
        for start in range(max(0, end - longest), end):
            if ok[start] and text[start:end] in vocab:
                ok[end] = True
                break
    return ok[len(text)]
```

## How fast is it?

- **Time:** O(n × L) substring checks, where L is the longest word length.
- **Extra memory:** O(n) for the table.
