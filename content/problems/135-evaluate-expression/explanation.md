## What the problem asks

Evaluate arithmetic written as text, with the usual priority rules, without using `eval`.

## The idea: a recursive descent parser

Describe the expression as a small grammar, one level per priority:

```
expr   = term   (("+" | "-") term)*
term   = factor (("*" | "/") factor)*
factor = "-" factor | "+" factor | "(" expr ")" | number
```

Then write **one function per rule**. They call each other, and the priorities come out right automatically:

- `expr` handles `+` and `-`. It asks `term` for each part, so `3 + 2 * 2` becomes `3 + term("2 * 2")`.
- `term` handles `*` and `/`, asking `factor` for each part.
- `factor` is a number, a bracketed expression (which calls `expr` again: that is the recursion), or a sign in front of a factor.

The loops in `expr` and `term` go **left to right**, so `8 - 3 - 2` is `(8 − 3) − 2 = 3`, as it should be.

## Division toward zero

Python's `//` rounds **down** (`-7 // 2 == -4`). To round toward zero, divide the absolute values and put the sign back.

## Walk through an example

`2 * (5 - 8) / 2`:

1. `expr` → `term`: `factor` = 2.
2. `*` → `factor` sees `(` → `expr` gives `5 − 8 = −3` → `2 × −3 = −6`.
3. `/` → `factor` = 2 → `−6 / 2 = −3`.

## Another way: two stacks

The "shunting-yard" algorithm keeps a stack of numbers and a stack of operators. It is equally good but harder to get right with signs and brackets.

## Common mistakes

- Evaluating strictly left to right (`3 + 2 * 2 = 10`).
- Using `//` for negative division.
- Forgetting the minus sign in front of a bracket.
- Reading only one digit of a multi-digit number.

## Full solution

```python
def calculate(expression):
    text = expression.replace(" ", "")
    pos = 0

    def peek():
        return text[pos] if pos < len(text) else ""

    def expr():
        nonlocal pos
        value = term()
        while peek() in ("+", "-") and peek():
            op = text[pos]
            pos += 1
            right = term()
            value = value + right if op == "+" else value - right
        return value

    def term():
        nonlocal pos
        value = factor()
        while peek() in ("*", "/") and peek():
            op = text[pos]
            pos += 1
            right = factor()
            if op == "*":
                value *= right
            else:
                q = abs(value) // abs(right)
                value = q if (value >= 0) == (right > 0) else -q
        return value

    def factor():
        nonlocal pos
        if peek() == "-":
            pos += 1
            return -factor()
        if peek() == "+":
            pos += 1
            return factor()
        if peek() == "(":
            pos += 1
            value = expr()
            pos += 1
            return value
        start = pos
        while peek().isdigit():
            pos += 1
        return int(text[start:pos])

    return expr()
```

## How fast is it?

- **Time:** O(n): every character is read once.
- **Extra memory:** O(n) for the recursion on deeply nested brackets.
