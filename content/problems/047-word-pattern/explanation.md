## What the problem asks

It is the "same shape" idea from letters to words: letters of the pattern pair up with words, one-to-one.

## The idea

1. Split the sentence into words. If the count differs from the pattern length, the answer is `False`.
2. Walk letter/word pairs together, with two dictionaries:
   - `letter_to_word`: the word each letter stands for,
   - `word_to_letter`: the letter each word belongs to.
3. `d.setdefault(key, value)` stores `value` if `key` is new and returns what is stored. If it returns something other than our current word (or letter), there is a clash.

## Walk through an example

`"abba"` / `"dog cat cat fish"`:

| letter | word | result |
| --- | --- | --- |
| a | dog | a→dog |
| b | cat | b→cat |
| b | cat | matches |
| a | fish | a is already dog → **False** |

## Common mistakes

- Checking only letter→word: `"ab"` / `"dog dog"` would wrongly pass (two letters, one word).
- Forgetting the length check: `zip` silently stops at the shorter one.

## Full solution

```python
def follows_pattern(pattern, sentence):
    words = sentence.split()
    if len(words) != len(pattern):
        return False
    letter_to_word, word_to_letter = {}, {}
    for letter, word in zip(pattern, words):
        if letter_to_word.setdefault(letter, word) != word:
            return False
        if word_to_letter.setdefault(word, letter) != letter:
            return False
    return True
```

## How fast is it?

- **Time:** O(n) for n words.
- **Extra memory:** O(n).
