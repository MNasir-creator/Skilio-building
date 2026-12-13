## What the problem asks

Among all substrings that are palindromes, return the longest (the first one on a tie).

## The idea: grow around every centre

Every palindrome has a **centre**:

- odd length (`"aba"`): the centre is one character,
- even length (`"abba"`): the centre is the gap between two characters.

A text of length n has n character centres and n − 1 gap centres, so 2n − 1 centres. For each centre, expand outwards while the characters on both sides match. That gives the longest palindrome around that centre.

The loop over `centre in range(2n − 1)` handles both kinds:

- `left = centre // 2`,
- `right = left + centre % 2` (same as `left` for character centres, one more for gap centres).

After expanding, the palindrome is `text[left + 1 : right]`, of length `right − left − 1`.

We only replace the best answer when the new one is **strictly** longer, so on ties the first one stays.

## Walk through an example

`"kayaks"`: around centre `y` (index 2) we expand to `a y a`, then to `k a y a k` → `"kayak"` (length 5). The next step would compare the character before `k` (there is none) with `s`, so it stops. No other centre gives anything as long, so `"kayak"` is the answer.

`"xyyz"`: no single letter grows, but the centre **between** the two `y`s gives `"yy"` (length 2). That is why even-length centres are needed.

## Common mistakes

- Only checking odd-length palindromes, which misses `"yy"`.
- Checking every substring with `s == s[::-1]`: O(n³).
- Returning a later palindrome of the same length.

## Full solution

```python
def longest_mirror(text):
    best_start, best_len = 0, 0
    for centre in range(2 * len(text) - 1):
        left = centre // 2
        right = left + centre % 2
        while left >= 0 and right < len(text) and text[left] == text[right]:
            left -= 1
            right += 1
        length = right - left - 1
        if length > best_len:
            best_start, best_len = left + 1, length
    return text[best_start:best_start + best_len]
```

## How fast is it?

- **Time:** O(n²) in the worst case (like `"aaaa..."`), but no extra memory.
- **Extra memory:** O(1) besides the answer.
