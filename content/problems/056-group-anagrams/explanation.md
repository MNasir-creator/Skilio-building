## What the problem asks

Words that are anagrams belong together. We need a way to recognise "same letters" quickly.

## The idea: a key that is the same for all anagrams

If you **sort the letters** of a word, all its anagrams give the same result: `"eat"`, `"tea"` and `"ate"` all become `"aet"`. Use that sorted string as a dictionary key:

```python
groups = {"aet": ["eat", "tea", "ate"], "ant": ["tan", "nat"], "abt": ["bat"]}
```

Then the dictionary's values are the groups.

## Step by step

1. For each word, `key = "".join(sorted(word))`.
2. `groups.setdefault(key, []).append(word)` creates the group if needed and adds the word.
3. Sort each group, then sort the list of groups (Python compares lists item by item, so this sorts by first word).

## Walk through an example

| word | key | groups |
| --- | --- | --- |
| eat | aet | aet: [eat] |
| tea | aet | aet: [eat, tea] |
| tan | ant | ant: [tan] |
| ate | aet | aet: [eat, tea, ate] |
| nat | ant | ant: [tan, nat] |
| bat | abt | abt: [bat] |

After sorting: `[["ate", "eat", "tea"], ["bat"], ["nat", "tan"]]`.

## Another key

Instead of sorting letters (O(k log k) per word), count them: a tuple of 26 counts is also the same for all anagrams and takes O(k) to build.

## Common mistakes

- Comparing every word with every other word: O(n²) comparisons.
- Using `set(word)` as the key: `"aab"` and `"abb"` would clash.
- Forgetting the required sort order of the output.

## Full solution

```python
def group_anagrams(words):
    groups = {}
    for w in words:
        key = "".join(sorted(w))
        groups.setdefault(key, []).append(w)
    return sorted(sorted(g) for g in groups.values())
```

## How fast is it?

- **Time:** O(n · k log k) for n words of length up to k (plus sorting the output).
- **Extra memory:** O(n · k) for the groups.
