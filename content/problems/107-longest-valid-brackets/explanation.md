## What the problem asks

Among all substrings that are balanced, find the longest.

## The idea: a stack of positions, with a "floor"

Keep a stack of **positions**. The bottom of the stack is always the position just **before** the current balanced run could start (a "floor"). Start with `-1` as the floor.

- On `(`: push its position.
- On `)`: pop.
  - If the stack is now **empty**, this `)` has no partner: it becomes the new floor (push its position). No balanced run can cross it.
  - Otherwise, the run from just after the position on top of the stack up to `i` is balanced: its length is `i − stack[-1]`.

## Walk through an example

`")()())"`

| i | ch | stack after | length |
| --- | --- | --- | --- |
| start | | [-1] | |
| 0 | ) | pop → empty → [0] | |
| 1 | ( | [0, 1] | |
| 2 | ) | [0] | 2 − 0 = 2 |
| 3 | ( | [0, 3] | |
| 4 | ) | [0] | 4 − 0 = **4** |
| 5 | ) | pop → empty → [5] | |

## Another neat way: two counting sweeps

Sweep left to right counting `(` and `)`. When they are equal, you have a balanced run of length `2 × count`; when `)` outnumbers `(`, reset both. Then do the same right to left (swapping roles) to catch runs like `"(()"`. O(1) memory.

## Common mistakes

- Counting all matched pairs in the whole string (`"()(()"` has 2 pairs but the longest run is 2, not 4).
- Forgetting the starting `-1` floor.

## Full solution

```python
def longest_balanced(text):
    stack = [-1]
    best = 0
    for i, ch in enumerate(text):
        if ch == "(":
            stack.append(i)
        else:
            stack.pop()
            if not stack:
                stack.append(i)
            else:
                best = max(best, i - stack[-1])
    return best
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(n) for the stack.
