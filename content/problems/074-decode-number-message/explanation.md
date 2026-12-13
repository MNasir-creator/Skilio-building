## What the problem asks

At every point you can read **one** digit (1–9) or **two** digits (10–26) as a letter. Count all possible readings of the whole string.

## The idea: ways to read the first i digits

Let `ways[i]` be the number of ways to read the first `i` digits.

- `ways[0] = 1`: one way to read nothing.
- To read up to digit `i`, the **last** letter is either:
  - the single digit `digits[i-1]` (allowed if it is not `"0"`) → adds `ways[i-1]`,
  - the two digits `digits[i-2:i]` (allowed if they form 10..26, which also rules out a leading 0) → adds `ways[i-2]`.

We only ever need the last two values, so we keep them in `prev1` (ways[i-1]) and `prev2` (ways[i-2]).

## Walk through an example

`"226"`

| i | one digit | two digits | ways |
| --- | --- | --- | --- |
| 0 | | | 1 |
| 1 | "2" ok → 1 | – | 1 |
| 2 | "2" ok → 1 | "22" ok → 1 | 2 |
| 3 | "6" ok → 2 | "26" ok → 1 | **3** |

## Common mistakes

- Allowing `"0"` as a single letter or `"06"` as a two-digit letter.
- Allowing `"27"`–`"99"` as one letter.
- Recursion without remembering results: exponential time for long strings.

## Full solution

```python
def decode_ways(digits):
    if not digits:
        return 0
    prev2, prev1 = 1, 1
    for i in range(1, len(digits) + 1):
        current = 0
        if digits[i - 1] != "0":
            current += prev1
        if i >= 2 and digits[i - 2] != "0" and 10 <= int(digits[i - 2:i]) <= 26:
            current += prev2
        prev2, prev1 = prev1, current
    return prev1
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(1).
