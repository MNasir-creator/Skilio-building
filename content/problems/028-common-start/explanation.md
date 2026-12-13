## What the problem asks

Find the longest beginning (prefix) that all words have in common.

## The idea: shrink a guess

The answer can never be longer than the first word, so start by guessing that the whole first word is the prefix. Then, for each other word, shorten the guess one character at a time until that word starts with it.

After all words, the guess is the longest prefix they all share.

## Walk through an example

`["flower", "flow", "flight"]`

| word | guess before | shrinking | guess after |
| --- | --- | --- | --- |
| flow | flower | flowe → flow ✓ | flow |
| flight | flow | flo → fl ✓ | fl |

Answer: `"fl"`.

## Another good way: column by column

Look at position 0 in every word, then position 1, and so on. Stop at the first position where the words disagree or one word ends. This is the version many people find easiest to explain.

## Common mistakes

- Crashing on an empty list (`words[0]`).
- Comparing only the first two words.
- Not stopping when a word is shorter than the current position (index errors).

## Full solution

```python
def common_prefix(words):
    if not words:
        return ""
    prefix = words[0]
    for w in words[1:]:
        while not w.startswith(prefix):
            prefix = prefix[:-1]
        if not prefix:
            break
    return prefix
```

## How fast is it?

- **Time:** O(S), where S is the total number of characters in all words.
- **Extra memory:** O(1) beyond the answer.
