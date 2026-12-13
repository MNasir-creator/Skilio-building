## What the problem asks

Find the longest sequence of characters that appears, in order, in both strings (gaps allowed). This **longest common subsequence** (LCS) is used in `diff` tools and DNA comparison.

## The idea: a table of answers for prefixes

Let `L[i][j]` be the LCS length of the first `i` characters of `a` and the first `j` characters of `b`.

- If either part is empty, `L = 0`.
- If the last characters match (`a[i-1] == b[j-1]`), they can end the shared sequence: `L[i][j] = L[i-1][j-1] + 1`.
- Otherwise, one of the two last characters is not used: `L[i][j] = max(L[i-1][j], L[i][j-1])`.

Fill the table row by row; the answer is `L[len(a)][len(b)]`.

We only ever look at the current and the previous row, so we keep just two rows (`previous` and `current`).

## Walk through an example

`a = "abcde"`, `b = "ace"`

|   | "" | a | c | e |
| --- | --- | --- | --- | --- |
| "" | 0 | 0 | 0 | 0 |
| a | 0 | **1** | 1 | 1 |
| b | 0 | 1 | 1 | 1 |
| c | 0 | 1 | **2** | 2 |
| d | 0 | 1 | 2 | 2 |
| e | 0 | 1 | 2 | **3** |

Bold cells are matches (diagonal + 1). Answer **3**.

## Common mistakes

- Confusing it with the longest common **substring** (which must be consecutive).
- Index shifts: the table is one bigger than the strings, so `L[i][j]` looks at `a[i-1]` and `b[j-1]`.
- Plain recursion without remembering: exponential time.

## Full solution

```python
def shared_length(a, b):
    previous = [0] * (len(b) + 1)
    for i in range(1, len(a) + 1):
        current = [0] * (len(b) + 1)
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                current[j] = previous[j - 1] + 1
            else:
                current[j] = max(previous[j], current[j - 1])
        previous = current
    return previous[len(b)]
```

## How fast is it?

- **Time:** O(n × m).
- **Extra memory:** O(m) with two rows.
