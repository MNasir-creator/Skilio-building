A year is a **leap year** if it divides by 4, **except** years that divide by 100, **unless** they also divide by 400. So 2024 and 2000 are leap years, but 1900 is not.

Write `count_leap_years(start, end)` that returns how many leap years there are from `start` to `end`, **both included**. If `start > end`, return 0.

**Example**

```python
count_leap_years(1996, 2004)  # 3   (1996, 2000, 2004)
count_leap_years(1900, 1900)  # 0
```
