## What the problem asks

Arrange the tasks to keep idle time as small as possible, respecting the gap between equal tasks.

## The idea: the most frequent task sets the frame

Let `top` be the largest count of any task (say `A` appears `top` times). The copies of `A` must be at least `gap + 1` units apart, so they create `top − 1` "blocks" of length `gap + 1`, followed by the last `A`:

```
A _ _ | A _ _ | A        (top = 3, gap = 2)
```

Other tasks fill the empty slots. If several tasks share the top count (`with_top` of them), they all appear in the last block too:

```
A B _ | A B _ | A B      → (3 − 1) × 3 + 2 = 8
```

So the frame length is `(top − 1) × (gap + 1) + with_top`.

If there are so many different tasks that the slots overflow, there is no idle time at all and the answer is just `len(tasks)`. So the answer is the larger of the two.

## Walk through an example

`A A A B B B`, gap 2: top = 3, with_top = 2 → frame = 2 × 3 + 2 = 8; 8 ≥ 6 → **8**.

Same tasks, gap 0: frame = 2 × 1 + 2 = 4, but there are 6 tasks → **6**.

## Another way

Simulate with a max-heap: in each window of `gap + 1` units, run the most frequent remaining tasks. Slower, but easy to trust.

## Common mistakes

- Forgetting `with_top` (tasks tied for the top count).
- Forgetting the `max(len(tasks), ...)` case where no idling is needed.

## Full solution

```python
def least_time(tasks, gap):
    counts = {}
    for t in tasks:
        counts[t] = counts.get(t, 0) + 1
    if not counts:
        return 0
    top = max(counts.values())
    with_top = sum(1 for c in counts.values() if c == top)
    frame = (top - 1) * (gap + 1) + with_top
    return max(len(tasks), frame)
```

## How fast is it?

- **Time:** O(n) to count the tasks.
- **Extra memory:** O(k) for k different tasks.
