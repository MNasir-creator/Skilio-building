## What the problem asks

Pick items from left to right, each strictly bigger than the last, and make the chain as long as possible.

## The O(n²) way

Let `best[i]` be the longest rising chain that **ends** at item `i`. It is 1 plus the best `best[j]` for an earlier `j` with a smaller value. Two loops, O(n²). It is correct and a great first solution.

## The faster idea: keep the smallest possible "tails"

Keep a list `tails` where `tails[k]` is the **smallest ending value** of any rising chain of length `k + 1` seen so far. A smaller ending value is always better, because it leaves more room for future numbers.

`tails` is always sorted, so for each new number `x` we can binary search it:

- If `x` is bigger than every tail, it extends the longest chain: append it.
- Otherwise, find the first tail that is `>= x` and replace it with `x` (we found a chain of that length ending lower).

The answer is the length of `tails`. Note: `tails` itself is **not** always a real chain, only its length is the answer.

## Walk through an example

`[10, 9, 2, 5, 3, 7, 101, 18]`

| x | tails |
| --- | --- |
| 10 | [10] |
| 9 | [9] |
| 2 | [2] |
| 5 | [2, 5] |
| 3 | [2, 3] |
| 7 | [2, 3, 7] |
| 101 | [2, 3, 7, 101] |
| 18 | [2, 3, 7, 18] |

Length **4**.

## Common mistakes

- Using `bisect_right` instead of `bisect_left`: equal numbers would extend a chain, which breaks "strictly increasing".
- Confusing subsequence (gaps allowed) with a run of neighbours.

## Full solution

```python
from bisect import bisect_left


def longest_rising(numbers):
    tails = []
    for x in numbers:
        i = bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)
```

## How fast is it?

- **Time:** O(n log n): one binary search per number.
- **Extra memory:** O(n) for the tails.
