## What the problem asks

Every digit can be any of its letters. List all combinations.

## The idea: grow the list digit by digit

Start with one empty word `[""]`. For each digit, **extend every word so far with every letter of that digit**:

```python
words = [w + ch for w in words for ch in letters[d]]
```

After `"2"`: `["a", "b", "c"]`. After `"3"`: each of those followed by `d`, `e` or `f`: 9 words.

Because the keypad letters are in alphabetical order and we extend in order, the result is already sorted.

## Same idea as backtracking

You could also write a recursive function that picks a letter for position 0, then position 1, and so on. The list-building version does the same work level by level and is easy to read.

## Walk through an example

`"23"`:

| after digit | words |
| --- | --- |
| start | [""] |
| 2 | ["a", "b", "c"] |
| 3 | ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"] |

## Common mistakes

- Returning `[""]` for an empty input (the task asks for `[]`).
- Forgetting that 7 and 9 have **four** letters.

## Full solution

```python
def keypad_words(digits):
    letters = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl",
               "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
    if not digits:
        return []
    words = [""]
    for d in digits:
        words = [w + ch for w in words for ch in letters[d]]
    return words
```

## How fast is it?

- **Time:** O(4ⁿ · n) for n digits (each word has n letters, and there are at most 4ⁿ words).
- **Extra memory:** Same as the output size.
