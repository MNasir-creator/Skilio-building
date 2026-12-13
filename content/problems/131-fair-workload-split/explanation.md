## What the problem asks

Cut the list into `days` consecutive pieces so the heaviest piece is as light as possible.

## The idea: guess the answer, then check it (binary search on the answer)

Turn the question around: **"If no day may have more than `limit` hours, how many days do we need?"** That is easy to answer greedily: fill each day with tasks until the next one would go over `limit`, then start a new day. Packing each day as full as possible never needs more days than any other way.

The bigger `limit` is, the fewer days we need. So there is a smallest `limit` that needs `<= days` days, and we can find it by **binary search**:

- The answer is at least `max(hours)` (the biggest task must fit in a day),
- and at most `sum(hours)` (everything in one day).

If `days_needed(mid) <= days`, `mid` works, so try smaller; otherwise we need more room.

Needing **fewer** days than allowed is fine: we can always split a day further, because every day needs only one task and `days <= len(hours)`.

## Walk through an example

`[7, 2, 5, 10, 8]`, 2 days. Range 10..32.

| limit | greedy days | works? |
| --- | --- | --- |
| 21 | [7,2,5] [10,8] → 2 | yes |
| 15 | [7,2,5] [10] [8] → 3 | no |
| 18 | [7,2,5] [10,8] → 2 | yes |
| 17 | [7,2,5] [10] [8] → 3 | no |

Smallest working limit: **18**.

## Common mistakes

- Starting `low` at 0 (a task bigger than the limit breaks the greedy count).
- A DP over (position, days) is O(n² × days): too slow here.

## Full solution

```python
def smallest_busiest_day(hours, days):
    def days_needed(limit):
        count, current = 1, 0
        for h in hours:
            if current + h > limit:
                count += 1
                current = 0
            current += h
        return count

    low, high = max(hours), sum(hours)
    while low < high:
        mid = (low + high) // 2
        if days_needed(mid) <= days:
            high = mid
        else:
            low = mid + 1
    return low
```

## How fast is it?

- **Time:** O(n × log(sum of hours)).
- **Extra memory:** O(1).
