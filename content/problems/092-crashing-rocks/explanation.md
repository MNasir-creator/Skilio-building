## What the problem asks

A crash only happens when a right-moving rock is followed (somewhere to its right) by a left-moving rock with nothing surviving between them.

## The idea: a stack of surviving rocks

Process the rocks from left to right. The stack holds the rocks that survive **so far**.

For a new rock:

- If it moves right, or the stack is empty, or the top of the stack moves left, nothing can hit it yet: push it.
- If it moves **left** and the top of the stack moves **right**, they crash:
  - top smaller → the top breaks; pop it and keep checking the next one,
  - same size → both break,
  - top bigger → the new rock breaks.

A left-moving rock can destroy several right-moving rocks in a row, hence the `while` loop.

## Walk through an example

`[10, 2, -5]`

| rock | stack before | what happens | stack after |
| --- | --- | --- | --- |
| 10 | [] | push | [10] |
| 2 | [10] | push | [10, 2] |
| -5 | [10, 2] | 2 < 5, pop; 10 > 5, -5 breaks | [10] |

## Common mistakes

- Making left-moving rocks crash into earlier left-moving rocks, or a left-moving rock crash into a **later** right-moving rock (they move apart).
- Forgetting the "same size" case.

## Full solution

```python
def after_crashes(rocks):
    stack = []
    for rock in rocks:
        alive = True
        while alive and rock < 0 and stack and stack[-1] > 0:
            if stack[-1] < -rock:
                stack.pop()
            elif stack[-1] == -rock:
                stack.pop()
                alive = False
            else:
                alive = False
        if alive:
            stack.append(rock)
    return stack
```

## How fast is it?

- **Time:** O(n): each rock is pushed and popped at most once.
- **Extra memory:** O(n) for the stack.
