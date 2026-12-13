## What the problem asks

One value has **more than half** of all the votes. Return it.

## Easy ways

- Count every value in a dictionary and return the one with the biggest count: O(n) time, O(k) memory.
- Sort and take the middle item (the majority must cover the middle): O(n log n).

## The clever way: the Boyer–Moore voting idea

Think of it as a fight. Keep a `candidate` and a `count`:

1. If `count` is 0, the current vote becomes the new candidate.
2. A vote **for** the candidate adds 1; a vote **against** subtracts 1.

Every "against" vote cancels one "for" vote. Since the majority value has more votes than **all the others together**, it can never be fully cancelled, so it is the candidate at the end.

## Walk through an example

`[2, 2, 1, 1, 1, 2, 2]`

| vote | candidate | count |
| --- | --- | --- |
| 2 | 2 | 1 |
| 2 | 2 | 2 |
| 1 | 2 | 1 |
| 1 | 2 | 0 |
| 1 | 1 | 1 |
| 2 | 1 | 0 |
| 2 | 2 | 1 |

Answer: **2**.

## Common mistakes

- This trick only works because a true majority (more than half) is **guaranteed**. Without that promise you must do a second pass to check the candidate really has more than half.
- Returning the most frequent value when "more than half" was not guaranteed.

## Full solution

```python
def majority(votes):
    candidate, count = None, 0
    for v in votes:
        if count == 0:
            candidate = v
        count += 1 if v == candidate else -1
    return candidate
```

## How fast is it?

- **Time:** O(n).
- **Extra memory:** O(1).
