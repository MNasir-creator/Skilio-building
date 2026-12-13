## What the problem asks

Convert a Roman numeral to a normal number. The only twist is the "subtract" rule: a smaller symbol **in front of** a larger one is taken away.

## The idea

Read the symbols from left to right. For each symbol, look at the **next** one:

- if the next symbol is larger, this symbol is a "subtract" symbol → `total -= value`;
- otherwise → `total += value`.

So `IV` is `-1 + 5 = 4`, and `XIV` is `10 - 1 + 5 = 14`.

## Walk through an example

`MCMXCIV`

| symbol | next | action | total |
| --- | --- | --- | --- |
| M (1000) | C | add | 1000 |
| C (100) | M | subtract | 900 |
| M (1000) | X | add | 1900 |
| X (10) | C | subtract | 1890 |
| C (100) | I | add | 1990 |
| I (1) | V | subtract | 1989 |
| V (5) | – | add | **1994** |

## Common mistakes

- Checking the **previous** symbol instead of the next, without undoing the earlier addition.
- Reading past the end of the string when looking at "the next symbol" (check `i + 1 < len(roman)`).
- Hard-coding only some pairs (IV, IX) and forgetting XL, XC, CD, CM.

## Full solution

```python
def roman_to_int(roman):
    value = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}
    total = 0
    for i, ch in enumerate(roman):
        v = value[ch]
        if i + 1 < len(roman) and v < value[roman[i + 1]]:
            total -= v
        else:
            total += v
    return total
```

## How fast is it?

- **Time:** O(n) for a numeral of n symbols.
- **Extra memory:** O(1).
