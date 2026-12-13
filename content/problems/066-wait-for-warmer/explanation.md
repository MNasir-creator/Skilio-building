## What the problem asks

For every day, find the next day that is warmer and report the distance.

## The slow way

For each day, look ahead until a warmer day: O(n²) when temperatures keep falling.

## The idea: a stack of days still waiting

Walk through the days in order and keep a stack of days that have **not yet found** a warmer day. Their temperatures on the stack go down from bottom to top (a warmer day would have already answered the cooler ones before it).

For each new day with temperature `t`:

1. While the day on top of the stack is **cooler** than `t`, today is its answer: pop it and record `today − that day`.
2. Push today (it is now waiting).

Every day is pushed once and popped at most once, so the whole thing is O(n). This pattern is called a **monotonic stack**.

## Walk through an example

`[73, 74, 75, 71, 69, 72, 76, 73]` (stack holds day numbers)

| day | t | popped (answers) | stack after |
| --- | --- | --- | --- |
| 0 | 73 | – | [0] |
| 1 | 74 | 0 → 1 | [1] |
| 2 | 75 | 1 → 1 | [2] |
| 3 | 71 | – | [2, 3] |
| 4 | 69 | – | [2, 3, 4] |
| 5 | 72 | 4 → 1, 3 → 2 | [2, 5] |
| 6 | 76 | 5 → 1, 2 → 4 | [6] |
| 7 | 73 | – | [6, 7] |

Days 6 and 7 never get an answer → 0.

## Common mistakes

- Popping on `<=`: an equal temperature is **not** warmer.
- Storing temperatures instead of day numbers on the stack (you need the day to compute the distance).

## Full solution

```python
def wait_for_warmer(temps):
    answer = [0] * len(temps)
    waiting = []
    for day, t in enumerate(temps):
        while waiting and temps[waiting[-1]] < t:
            earlier = waiting.pop()
            answer[earlier] = day - earlier
        waiting.append(day)
    return answer
```

## How fast is it?

- **Time:** O(n): each day is pushed and popped at most once.
- **Extra memory:** O(n) for the stack.
