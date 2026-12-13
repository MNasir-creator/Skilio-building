## What the problem asks

Put all 0s first, then 1s, then 2s, in a single sweep. This is the famous **Dutch national flag** problem.

## The idea: three regions

Keep three pointers that split the list into four parts:

```
[ 0 0 0 | 1 1 1 | ? ? ? ? | 2 2 2 ]
          ^low    ^mid    ^high
```

- before `low`: all 0s,
- from `low` to `mid − 1`: all 1s,
- from `mid` to `high`: not looked at yet,
- after `high`: all 2s.

Look at `colours[mid]`:

- **0**: swap it with `colours[low]` (a 1, or itself) and move both `low` and `mid` forward.
- **1**: it is already in the right region; move `mid` forward.
- **2**: swap it with `colours[high]` and move `high` back. Do **not** move `mid`: the value swapped in from `high` has not been looked at yet.

Stop when `mid` passes `high`.

## Walk through an example

`[2, 0, 1]`: mid=0 sees 2 → swap with high → `[1, 0, 2]`, high=1. mid=0 sees 1 → mid=1. mid=1 sees 0 → swap with low → `[0, 1, 2]`, low=1, mid=2 > high → done.

## Common mistakes

- Moving `mid` forward after swapping with `high` (the new value is skipped).
- Counting 0s, 1s, 2s and rewriting the list is also correct (two passes), and a perfectly good answer in practice.

## Full solution

```python
def sort_colours(colours):
    low, mid, high = 0, 0, len(colours) - 1
    while mid <= high:
        if colours[mid] == 0:
            colours[low], colours[mid] = colours[mid], colours[low]
            low += 1
            mid += 1
        elif colours[mid] == 1:
            mid += 1
        else:
            colours[mid], colours[high] = colours[high], colours[mid]
            high -= 1
    return colours
```

## How fast is it?

- **Time:** O(n): one pass.
- **Extra memory:** O(1).
