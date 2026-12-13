## What the problem asks

Every closing bracket must match the **most recent** opening bracket that is still open. At the end, nothing may be left open.

## The idea: a stack

A **stack** is a list where you only add and remove at the end ("last in, first out"), exactly like the rule "the last one opened is the first one closed".

1. When you see an opening bracket, push it on the stack.
2. When you see a closing bracket, the top of the stack must be its matching opener:
   - if the stack is empty, there is nothing to close → `False`;
   - if the top is a different type → `False`;
   - otherwise pop it.
3. At the end the stack must be empty (no unclosed brackets).

The dictionary `closing` maps each closer to its opener, which keeps the code short.

## Walk through an example

`"([)]"`

| char | stack after |
| --- | --- |
| ( | ( |
| [ | ( [ |
| ) | top is `[`, but `)` needs `(` → **False** |

## Common mistakes

- Only counting brackets: `"([)]"` has equal counts of each type but is not balanced.
- Forgetting the final check: `"(("` would wrongly return `True`.
- Calling `stack[-1]` on an empty stack (crash for `")"`).

## Full solution

```python
def is_balanced(text):
    closing = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in text:
        if ch in closing:
            if not stack or stack[-1] != closing[ch]:
                return False
            stack.pop()
        else:
            stack.append(ch)
    return not stack
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(n) in the worst case (all openers).
