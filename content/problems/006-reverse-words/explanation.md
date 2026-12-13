## What the problem asks

We get one string and must return a new string with the same words, last word first. The tricky part is the spaces: the input can have extra spaces anywhere, but the output must be clean, with exactly one space between words.

## The idea

Split the sentence into a list of words, reverse that list, and join it back together with single spaces.

Python's `str.split()` **with no argument** does exactly the cleaning we need: it splits on any run of whitespace and drops empty pieces, so `"  keep   it simple ".split()` is `["keep", "it", "simple"]`.

## Step by step

1. `words = sentence.split()` gives the words without any spaces.
2. `reversed(words)` walks the list from the end to the start.
3. `" ".join(...)` glues the words together with one space between each pair.
4. If there were no words, `join` of an empty list is `""`, which is what we want.

## Walk through an example

`"  keep   it simple "`

| Step | Value |
| --- | --- |
| split | `["keep", "it", "simple"]` |
| reversed | `["simple", "it", "keep"]` |
| join | `"simple it keep"` |

## Common mistakes

- Using `split(" ")` (with a space). That keeps empty strings for every extra space, so you get double spaces in the answer.
- Reversing the **characters** (`sentence[::-1]`) instead of the words: that gives `"elpmis ti peek"`.
- Forgetting the empty case: `"   "` must give `""`, not `" "`.

## Full solution

```python
def reverse_words(sentence):
    words = sentence.split()
    return " ".join(reversed(words))
```

## How fast is it?

- **Time:** O(n), where n is the length of the sentence: every character is looked at a constant number of times.
- **Extra memory:** O(n) for the list of words and the new string.
