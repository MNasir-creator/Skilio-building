## What the problem asks

Count the years in a range that follow the leap-year rule.

## The leap-year rule as code

```python
(y % 4 == 0 and y % 100 != 0) or y % 400 == 0
```

The simple solution loops over every year in the range and counts the ones that pass this test. That is perfectly fine for short ranges.

## A faster idea: count up to a year

How many leap years are there from year 1 up to year `y`?

- `y // 4` years divide by 4,
- minus `y // 100` that divide by 100 (not leap),
- plus `y // 400` that divide by 400 (leap after all).

Call that `upto(y)`. Then the leap years from `start` to `end` are `upto(end) - upto(start - 1)`: everything up to `end`, minus everything **before** `start`. This works in O(1) for any range, even millions of years.

## Walk through an example

`start = 1996`, `end = 2004`:

- `upto(2004) = 501 - 20 + 5 = 486`
- `upto(1995) = 498 - 19 + 4 = 483`
- answer: 486 − 483 = **3**.

## Common mistakes

- Forgetting the 100 or 400 rule: 1900 is **not** a leap year, 2000 **is**.
- `upto(end) - upto(start)` (without the `- 1`) forgets `start` itself.

## Full solution

```python
def count_leap_years(start, end):
    def upto(y):
        return y // 4 - y // 100 + y // 400
    if start > end:
        return 0
    return upto(end) - upto(start - 1)
```

## How fast is it?

- **Time:** O(1) with the counting formula (O(end − start) with a loop).
- **Extra memory:** O(1).
