## What the problem asks

This is called being *isomorphic*. Every character of `a` must always turn into the same character of `b`, **and** two different characters of `a` may not turn into the same character of `b`.

## The idea: two dictionaries

Read both strings side by side, pair by pair `(x, y)`:

- `forward[x]` remembers what `x` turns into. If `x` was seen before with a different partner, fail.
- `backward[y]` remembers which character turns into `y`. If `y` is already used by a different `x`, fail.

`forward.get(x, y) != y` reads as "if `x` already has a partner and it is not `y`".

## Walk through an example

`"badc"` vs `"baba"`:

| x | y | forward | backward | ok? |
| --- | --- | --- | --- | --- |
| b | b | b→b | b←b | yes |
| a | a | a→a | a←a | yes |
| d | b | | b is taken by b | **no** |

## Another neat way

Turn each word into its "shape": the position where each character first appeared. `"egg"` → `[0, 1, 1]`, `"add"` → `[0, 1, 1]`. Same shape lists mean same shape words.

## Common mistakes

- Checking only one direction: `"badc"` and `"baba"` would pass.
- Forgetting different lengths.

## Full solution

```python
def same_shape(a, b):
    if len(a) != len(b):
        return False
    forward, backward = {}, {}
    for x, y in zip(a, b):
        if forward.get(x, y) != y or backward.get(y, x) != x:
            return False
        forward[x] = y
        backward[y] = x
    return True
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(k) for k different characters.
