## What the problem asks

Find the overlap of two lists, without repeats, in sorted order.

## The idea: sets

A Python `set` keeps each value once and has very fast "is it in here?" checks. The **intersection** of two sets (`set_a & set_b`) is exactly "values in both". Then `sorted(...)` turns it into a sorted list.

## Walk through an example

`a = [4, 9, 5]`, `b = [9, 4, 9, 8, 4]` → `{4, 9, 5} & {9, 4, 8}` = `{4, 9}` → sorted → `[4, 9]`.

## Without sets

If both lists were sorted, you could also walk them with two pointers (like merging): when the values are equal, record it once and move both; otherwise move the pointer at the smaller value.

## Common mistakes

- Using `x in b` with a **list** `b` inside a loop over `a`: correct but O(n × m).
- Forgetting to remove duplicates (`[2, 2]`).
- Forgetting to sort: sets have no order.

## Full solution

```python
def common_items(a, b):
    return sorted(set(a) & set(b))
```

## How fast is it?

- **Time:** O(n + m) to build the sets, plus O(k log k) to sort the k common values.
- **Extra memory:** O(n + m).
