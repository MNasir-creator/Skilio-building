---
title: Python dates and times
summary: Create dates and times, do date arithmetic with timedelta, format and parse dates, and handle time zones correctly.
chapter: Modules
minutes: 12
quiz:
  - q: "What is `date(2026, 12, 25) - date(2026, 12, 1)`?"
    kind: single
    options: ["24", "timedelta(days=24)", "An error"]
    correct: [1]
    explain: "Subtracting two dates gives a timedelta; its .days is 24."
  - q: "Which method turns a datetime into text in a chosen format?"
    kind: single
    options: ["strptime", "strftime", "format_date"]
    correct: [1]
    explain: "strftime = string FROM time. strptime parses text INTO a datetime."
  - q: "What does the format code %Y mean?"
    kind: single
    options: ["Two-digit year", "Four-digit year", "Day of the year"]
    correct: [1]
    explain: "%Y is the full year, such as 2026; %y is the two-digit year."
  - q: "How do you get the date 30 days after `d`?"
    kind: single
    options: ["d + 30", "d + timedelta(days=30)", "d.add(30)"]
    correct: [1]
    explain: "Add a timedelta; plain numbers cannot be added to dates."
  - q: "Why should a web server store times in UTC?"
    kind: single
    options: ["UTC is faster", "One shared reference avoids confusion between users' time zones and daylight saving", "Python requires it"]
    correct: [1]
    explain: "Store in UTC and convert to each user's local time only for display."
---
Dates and times appear in almost every real program: due dates, order times, streaks, birthdays, reports "for last month". They are also full of traps: months have different lengths, years can be leap years, clocks change for daylight saving, and users live in different time zones. Python's **datetime** module handles the hard parts for you. This page shows how to create dates and times, calculate with them, turn them into text and back, and deal with time zones.

## The main types

The `datetime` module has four types you will use:

- `date`: a calendar date (year, month, day).
- `time`: a time of day (hour, minute, second).
- `datetime`: a date and a time together.
- `timedelta`: a duration, such as "3 days" or "90 minutes".

```python
from datetime import date, time, datetime, timedelta

launch = date(2026, 12, 1)
alarm = time(7, 30)
meeting = datetime(2026, 12, 1, 14, 45)
print(launch)
print(alarm)
print(meeting)
print(launch.year, launch.month, launch.day)
```

```text
2026-12-01
07:30:00
2026-12-01 14:45:00
2026 12 1
```

Python prints dates in the international **ISO format**, year-month-day, which sorts correctly as text and is never ambiguous.

To get the current date or time, use `date.today()` and `datetime.now()`. Their values change every second, so the examples on this page use fixed dates.

## Day of the week

`weekday()` returns 0 for Monday up to 6 for Sunday; `strftime("%A")` gives the name:

```python
from datetime import date

d = date(2026, 12, 1)
print(d.weekday())
print(d.strftime("%A"))
print(d.isoweekday())   # 1 = Monday ... 7 = Sunday
```

```text
1
Tuesday
2
```

## Date arithmetic with timedelta

Add or subtract a `timedelta` to move a date or time:

```python
from datetime import date, timedelta

start = date(2026, 12, 1)
print(start + timedelta(days=30))
print(start - timedelta(weeks=2))
print(start + timedelta(days=31))
```

```text
2026-12-31
2026-11-17
2027-01-01
```

The calendar is handled for you: month ends and year ends roll over correctly.

Subtracting one date from another gives a `timedelta`:

```python
from datetime import date

today = date(2026, 12, 1)
exam = date(2027, 1, 15)
gap = exam - today
print(gap)
print(gap.days, "days to go")
print(gap.days // 7, "weeks and", gap.days % 7, "days")
```

```text
45 days, 0:00:00
45 days to go
6 weeks and 3 days
```

With datetimes, timedeltas include hours, minutes and seconds:

```python
from datetime import datetime

check_in = datetime(2026, 12, 1, 9, 15)
check_out = datetime(2026, 12, 1, 17, 40)
worked = check_out - check_in
print(worked)
print(worked.total_seconds() / 3600, "hours")
```

```text
8:25:00
8.416666666666666 hours
```

## Comparing and sorting dates

Dates compare naturally: earlier is "less than" later.

```python
from datetime import date

deadline = date(2026, 12, 10)
submitted = date(2026, 12, 12)
print(submitted > deadline)
dates = [date(2026, 3, 1), date(2025, 12, 31), date(2026, 1, 15)]
print(sorted(dates))
print(min(dates))
```

```text
True
[datetime.date(2025, 12, 31), datetime.date(2026, 1, 15), datetime.date(2026, 3, 1)]
2025-12-31
```

The middle line shows the `repr` of dates inside a list, which is how Python writes a date in code.

## Formatting dates: strftime

`strftime` ("string from time") turns a date into text using **format codes**:

| Code | Meaning | Example |
|---|---|---|
| `%Y` | four-digit year | 2026 |
| `%m` | month as two digits | 12 |
| `%d` | day as two digits | 01 |
| `%B` / `%b` | month name / short | December / Dec |
| `%A` / `%a` | weekday / short | Tuesday / Tue |
| `%H:%M` | 24-hour time | 14:45 |
| `%I:%M %p` | 12-hour time | 02:45 PM |

```python
from datetime import datetime

meeting = datetime(2026, 12, 1, 14, 45)
print(meeting.strftime("%d/%m/%Y"))
print(meeting.strftime("%A %d %B %Y"))
print(meeting.strftime("%b %d, %Y at %I:%M %p"))
print(f"{meeting:%Y-%m-%d %H:%M}")
```

```text
01/12/2026
Tuesday 01 December 2026
Dec 01, 2026 at 02:45 PM
2026-12-01 14:45
```

The last line shows that f-strings accept the same codes after a colon.

## Parsing text: strptime

`strptime` ("string parse time") does the opposite: it reads text in a known format and creates a `datetime`:

```python
from datetime import datetime

raw = "25/12/2026 18:30"
when = datetime.strptime(raw, "%d/%m/%Y %H:%M")
print(when)
print(when.date(), when.time())
```

```text
2026-12-25 18:30:00
2026-12-25 18:30:00
```

For ISO-format text, `fromisoformat` is simpler and faster:

```python
from datetime import date, datetime

print(date.fromisoformat("2026-12-01"))
print(datetime.fromisoformat("2026-12-01T14:45:00"))
```

```text
2026-12-01
2026-12-01 14:45:00
```

If the text does not match the format, Python raises a `ValueError`, which you can catch with `try`/`except`.

## Useful calendar facts

```python
import calendar
from datetime import date

print(calendar.isleap(2028))
print(calendar.monthrange(2027, 2)[1])   # days in February 2027
first = date(2026, 12, 1)
last = first.replace(day=calendar.monthrange(first.year, first.month)[1])
print(last)
```

```text
True
28
2026-12-31
```

`replace()` creates a new date with some parts changed, which is handy for "first day of the month" or "same day next year".

## Time zones

A datetime without time zone information is called **naive**. A datetime with a time zone is **aware**. Python's `zoneinfo` module (3.9+) knows the world's time zones and their daylight saving rules:

```python
from datetime import datetime
from zoneinfo import ZoneInfo

meeting_utc = datetime(2026, 12, 1, 9, 0, tzinfo=ZoneInfo("UTC"))
for city, zone in [("Karachi", "Asia/Karachi"), ("London", "Europe/London"), ("New York", "America/New_York")]:
    local = meeting_utc.astimezone(ZoneInfo(zone))
    print(f"{city:<9} {local:%H:%M}")
```

```text
Karachi   14:00
London    09:00
New York  04:00
```

The professional rule: **store times in UTC** and convert to each user's own time zone only when you show them. That is exactly how this site keeps your streak in your own time zone.

## Common mistakes

- **Adding a number to a date.** Use `timedelta(days=n)`.
- **Mixing up `strftime` and `strptime`.** f-for-format (to text), p-for-parse (from text).
- **Confusing `%m` (month) with `%M` (minute)** in format strings.
- **Comparing naive and aware datetimes**, which raises a `TypeError`. Make both aware.
- **Using `datetime.now()` in tests**, which makes results change; pass dates in as arguments instead.

## Summary

- `date`, `time`, `datetime` and `timedelta` model dates, times and durations.
- Add a `timedelta` to move a date; subtract two dates to get a `timedelta`.
- `strftime` and f-strings format dates as text; `strptime` and `fromisoformat` parse text.
- `calendar` answers leap-year and month-length questions; `replace` changes parts of a date.
- Use `zoneinfo` for time zones; store in UTC, display in local time.
