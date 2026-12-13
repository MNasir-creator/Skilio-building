## What the problem asks

Keep each item only once, and keep the order in which items first appeared.

## Why not just `list(set(items))`?

A set removes duplicates, but it does **not** keep order. `list(set([3, 1, 3, 2]))` might give `[1, 2, 3]`. So we need to track order ourselves.

## The idea

Walk through the list once and keep two things:

- `seen`: a set of items we have already added (fast "have I seen this?" checks),
- `result`: the answer list, in order.

For each item: if it is not in `seen`, add it to both.

## Walk through an example

`[3, 1, 3, 2, 1]`

| item | in seen? | result |
| --- | --- | --- |
| 3 | no | [3] |
| 1 | no | [3, 1] |
| 3 | yes | [3, 1] |
| 2 | no | [3, 1, 2] |
| 1 | yes | [3, 1, 2] |

## Common mistakes

- Checking `if item not in result` instead of a set. It works, but each check scans the whole result list, so the program becomes O(n²) and slow for long lists.
- Changing the input list while looping over it.

**Tip:** `list(dict.fromkeys(items))` also works, because dictionaries keep insertion order in Python 3.7+.

## Full solution

```python
def dedupe(items):
    seen = set()
    result = []
    for item in items:
        if item not in seen:
            seen.add(item)
            result.append(item)
    return result
```

## How fast is it?

- **Time:** O(n): each set check and add is O(1) on average.
- **Extra memory:** O(n) for the set and the result.
