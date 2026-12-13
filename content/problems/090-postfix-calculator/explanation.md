## What the problem asks

Compute the value of a postfix expression. Postfix needs no brackets: the order of the tokens says everything.

## The idea: a stack of numbers

Read the tokens from left to right:

- A **number**: push it on the stack.
- An **operator**: pop the top two numbers, apply the operator, push the result.

At the end, the stack holds one number: the answer.

**Order matters:** the first number popped is the **right** operand. For `5 3 -` we pop `3` (b) then `5` (a) and compute `a − b = 2`.

## Division towards zero

Python's `//` rounds **down** (`-7 // 2 == -4`), but the task wants rounding towards zero (`-3`). So we divide the absolute values and put the sign back: negative only if exactly one of the numbers is negative.

## Walk through an example

`["4", "13", "5", "/", "+"]`

| token | stack |
| --- | --- |
| 4 | [4] |
| 13 | [4, 13] |
| 5 | [4, 13, 5] |
| / | 13 / 5 = 2 → [4, 2] |
| + | 4 + 2 = 6 → [6] |

## Common mistakes

- Swapping the operands for `-` and `/`.
- Using `//` directly for negative results.
- Treating `"-3"` as the minus operator (check the whole token, not its first character).

## Full solution

```python
def eval_postfix(tokens):
    stack = []
    for t in tokens:
        if t in ("+", "-", "*", "/"):
            b = stack.pop()
            a = stack.pop()
            if t == "+":
                stack.append(a + b)
            elif t == "-":
                stack.append(a - b)
            elif t == "*":
                stack.append(a * b)
            else:
                q = abs(a) // abs(b)
                stack.append(q if (a >= 0) == (b > 0) else -q)
        else:
            stack.append(int(t))
    return stack[-1]
```

## How fast is it?

- **Time:** O(n) for n tokens.
- **Extra memory:** O(n) for the stack.
