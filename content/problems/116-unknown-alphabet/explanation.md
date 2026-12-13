## What the problem asks

From words sorted in an unknown alphabet, rebuild that alphabet.

## Step 1: what does each pair of neighbouring words tell us?

Compare two neighbouring words letter by letter. At the **first position where they differ**, the letter in the first word comes **before** the letter in the second word. Nothing after that position tells us anything.

- `"wrt"` vs `"wrf"` → `t` before `f`.
- `"wrf"` vs `"er"` → `w` before `e`.

If one word is the beginning of the other, the shorter one must come first. `"abc"` before `"ab"` is impossible → `""`.

## Step 2: order the letters (topological sort)

Each rule is an arrow "x comes before y". We need an order of all letters that follows every arrow: a **topological order** (see the course-plan problem).

1. Count for each letter how many letters must come before it (`needs`).
2. Letters with `needs == 0` are ready.
3. Repeatedly take a ready letter, write it down, and reduce `needs` for the letters after it.

To get the **smallest** order in English alphabetical terms, keep the ready letters in a **min-heap** and always take the earliest letter.

If some letters never become ready, the rules form a circle → `""`.

## Walk through an example

`["wrt", "wrf", "er", "ett", "rftt"]` gives `t→f`, `w→e`, `r→t`, `e→r`.

Ready at the start: `w` (needs nothing). Then `e`, then `r`, then `t`, then `f` → `"wertf"`.

## Common mistakes

- Comparing letters **after** the first difference.
- Forgetting letters that appear in no rule (they still belong in the answer).
- Missing the "longer word before its own prefix" case.

## Full solution

```python
import heapq


def alphabet_order(words):
    letters = sorted({ch for w in words for ch in w})
    after = {ch: set() for ch in letters}
    needs = {ch: 0 for ch in letters}
    for a, b in zip(words, words[1:]):
        for x, y in zip(a, b):
            if x != y:
                if y not in after[x]:
                    after[x].add(y)
                    needs[y] += 1
                break
        else:
            if len(a) > len(b):
                return ""
    ready = [ch for ch in letters if needs[ch] == 0]
    heapq.heapify(ready)
    order = []
    while ready:
        ch = heapq.heappop(ready)
        order.append(ch)
        for nxt in after[ch]:
            needs[nxt] -= 1
            if needs[nxt] == 0:
                heapq.heappush(ready, nxt)
    return "".join(order) if len(order) == len(letters) else ""
```

## How fast is it?

- **Time:** O(total letters in all words + A log A) for an alphabet of A letters.
- **Extra memory:** O(A²) at most for the rules.
