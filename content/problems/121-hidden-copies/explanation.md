## What the problem asks

Count the ways to choose positions in `text` that spell `word` in order. `"rabbbit"` has three `b`s and we need two of them: 3 ways.

## The idea: count ways for every prefix of the word

Let `ways[j]` = the number of ways to spell the first `j` letters of `word` using the part of `text` read so far.

- `ways[0] = 1`: there is exactly one way to spell the empty word (choose nothing).
- When we read a new text character `ch`, every `j` with `word[j−1] == ch` gains new ways: each way to spell the first `j − 1` letters can now be finished with this `ch`. So `ways[j] += ways[j − 1]`.

**Go through `j` from high to low.** Otherwise the same text character could be used twice: updating `ways[1]` first and then using the **new** `ways[1]` for `ways[2]` in the same step.

The answer is `ways[len(word)]` after reading the whole text.

## Walk through an example

`text = "babgbag"`, `word = "bag"` (ways for "", b, ba, bag):

| ch | ways |
| --- | --- |
| start | 1, 0, 0, 0 |
| b | 1, 1, 0, 0 |
| a | 1, 1, 1, 0 |
| b | 1, 2, 1, 0 |
| g | 1, 2, 1, 1 |
| b | 1, 3, 1, 1 |
| a | 1, 3, 4, 1 |
| g | 1, 3, 4, **5** |

## Common mistakes

- Looping `j` upwards (using a character twice).
- Trying every subset of positions: exponential.
- The counts grow very fast. Python integers never overflow, but in languages like Java or C++ you would need 64-bit integers or a modulus.

## Full solution

```python
def count_hidden(text, word):
    ways = [1] + [0] * len(word)
    for ch in text:
        for j in range(len(word), 0, -1):
            if word[j - 1] == ch:
                ways[j] += ways[j - 1]
    return ways[len(word)]
```

## How fast is it?

- **Time:** O(n × m) for text length n and word length m.
- **Extra memory:** O(m).
