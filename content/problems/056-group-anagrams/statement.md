Write `group_anagrams(words)` that groups words that are anagrams of each other (same letters, same counts, any order).

To make the answer unique:

- sort the words **inside** each group alphabetically,
- sort the groups by their first word.

Duplicate words stay (both copies go in the group).

**Example**

```python
group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"])
# [["ate", "eat", "tea"], ["bat"], ["nat", "tan"]]
```
