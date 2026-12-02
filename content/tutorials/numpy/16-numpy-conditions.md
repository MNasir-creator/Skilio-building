---
title: Conditional logic with where, select and clip
summary: Replace if/else loops with np.where, choose between several cases with np.select, limit values with clip, and build labels and flags from conditions.
chapter: Computing
minutes: 10
quiz:
  - q: "What does `np.where(a > 0, a, 0)` do?"
    kind: single
    options: ["Returns the positions of positive values", "Keeps positive values and replaces the rest with 0", "Deletes negative values"]
    correct: [1]
    explain: "With three arguments, where picks from the second where the condition is True, else from the third."
  - q: "What does `np.where(a > 0)` with one argument return?"
    kind: single
    options: ["The values above 0", "A tuple with the positions where the condition is True", "A boolean mask"]
    correct: [1]
    explain: "With one argument it behaves like np.nonzero."
  - q: "In np.select, if several conditions are True for an element, which choice is used?"
    kind: single
    options: ["The last matching one", "The first matching one", "The average"]
    correct: [1]
    explain: "Conditions are checked in order and the first match wins."
  - q: "What does `np.clip(a, 0, 100)` do?"
    kind: single
    options: ["Removes values outside 0-100", "Sets values below 0 to 0 and above 100 to 100", "Scales values to 0-100"]
    correct: [1]
    explain: "clip limits values to a range without removing any."
---
In plain Python, you would write `if`/`else` inside a loop to treat values differently: a discount if the order is large, a label of "pass" or "fail", a cap on a score. With arrays, loops are slow and wordy. NumPy has vectorised tools that apply conditions to every element at once: `np.where` for two-way choices, `np.select` for several cases, and `np.clip` for limits. Together with the boolean masks from earlier, they cover almost every kind of conditional logic.

## np.where: if/else for arrays

`np.where(condition, value_if_true, value_if_false)` builds a new array, choosing element by element:

```python
import numpy as np

scores = np.array([45, 78, 92, 61, 38])
print(np.where(scores >= 50, "pass", "fail"))
print(np.where(scores >= 50, scores, 0))
```

```text
['fail' 'pass' 'pass' 'pass' 'fail']
[ 0 78 92 61  0]
```

Compare this with the loop it replaces:

```python
scores = [45, 78, 92, 61, 38]
labels = []
for s in scores:
    if s >= 50:
        labels.append("pass")
    else:
        labels.append("fail")
print(labels)
```

```text
['fail', 'pass', 'pass', 'pass', 'fail']
```

### Arrays as both choices

Both choices can be arrays (or broadcast to the same shape), so each element can come from a different calculation:

```python
import numpy as np

order_totals = np.array([40.0, 120.0, 75.0, 300.0])
shipping = np.where(order_totals >= 100, 0.0, 5.0)
discount = np.where(order_totals >= 200, order_totals * 0.10, 0.0)
to_pay = order_totals + shipping - discount
print(shipping)
print(discount)
print(to_pay)
```

```text
[5. 0. 5. 0.]
[ 0.  0.  0. 30.]
[ 45. 120.  80. 270.]
```

Free shipping over 100 and a 10% discount over 200, applied to every order in three lines.

### Nested where

You can nest `np.where` for three outcomes, but it gets hard to read quickly:

```python
import numpy as np

temps = np.array([5, 18, 27, 33, 12])
print(np.where(temps < 10, "cold", np.where(temps < 25, "mild", "hot")))
```

```text
['cold' 'mild' 'hot' 'hot' 'mild']
```

For more than two or three cases, `np.select` is clearer.

### where with one argument

With only a condition, `np.where` returns the **positions** where it is true (like `np.nonzero`):

```python
import numpy as np

temps = np.array([5, 18, 27, 33, 12])
print(np.where(temps > 20))
print(np.where(temps > 20)[0])
```

```text
(array([2, 3]),)
[2 3]
```

The result is a tuple with one array per dimension, which is why `[0]` is needed for 1D data.

## np.select: several cases

`np.select(conditions, choices, default)` checks a list of conditions **in order**; for each element, the first condition that is true picks the matching choice:

```python
import numpy as np

scores = np.array([95, 82, 67, 54, 38, 71])
conditions = [scores >= 90, scores >= 80, scores >= 65, scores >= 50]
choices = ["A", "B", "C", "D"]
print(np.select(conditions, choices, default="F"))
```

```text
['A' 'B' 'C' 'D' 'F' 'C']
```

Because the first match wins, 95 is an A even though it also satisfies `>= 80`. Order the conditions from most to least specific.

The choices can be calculations too. Here a tax rate depends on the income band:

```python
import numpy as np

income = np.array([8_000, 25_000, 60_000, 150_000])
conditions = [income <= 10_000, income <= 50_000, income <= 100_000]
rates = [0.0, 0.10, 0.20]
tax = np.select(conditions, [income * r for r in rates], default=income * 0.30)
print(tax)
```

```text
[    0.  2500. 12000. 45000.]
```

(Real tax systems tax each band separately; this simplified version applies one rate to the whole income.)

## np.clip: limits

`np.clip(a, low, high)` replaces values below `low` with `low` and values above `high` with `high`:

```python
import numpy as np

scores = np.array([-5, 45, 102, 88, 120])
print(np.clip(scores, 0, 100))
brightness = np.array([0.2, 1.4, -0.1, 0.9])
print(np.clip(brightness, 0.0, 1.0))
print(np.clip(scores, 0, None))
```

```text
[  0  45 100  88 100]
[0.2 1.  0.  0.9]
[  0  45 102  88 120]
```

Pass `None` for a side with no limit. Clipping is common for sensor readings, image pixel values and probabilities.

## Building flags and labels

Conditions are often turned into numeric flags (0 or 1), which count, sum and feed into models easily:

```python
import numpy as np

amounts = np.array([12.5, 950.0, 40.0, 3200.0, 75.0])
countries = np.array(["PK", "PK", "AE", "US", "PK"])
large = (amounts > 500).astype(int)
foreign = (countries != "PK").astype(int)
risk_score = large * 2 + foreign
print(large, foreign, risk_score)
print("review:", np.flatnonzero(risk_score >= 2))
```

```text
[0 1 0 1 0] [0 0 1 1 0] [0 2 1 3 0]
review: [1 3]
```

The risk score combines two rules; transactions 1 and 3 need review.

## Conditions with missing values

`nan` compares as `False` with everything, so check it explicitly with `np.isnan`:

```python
import numpy as np

readings = np.array([12.0, np.nan, 31.0, 18.0])
print(readings > 15)
status = np.select(
    [np.isnan(readings), readings > 25],
    ["missing", "high"],
    default="normal",
)
print(status)
```

```text
[False False  True  True]
['normal' 'missing' 'high' 'normal']
```

## A worked example: shipping costs

A shop charges by weight band, adds a surcharge for remote areas, and caps the cost at 22:

```python
import numpy as np

weights = np.array([0.4, 1.8, 4.5, 12.0, 25.0])
remote = np.array([False, True, False, True, True])
base = np.select(
    [weights <= 1, weights <= 5, weights <= 15],
    [3.0, 6.0, 12.0],
    default=20.0,
)
cost = base + np.where(remote, 5.0, 0.0)
cost = np.clip(cost, None, 22.0)
for w, r, c in zip(weights, remote, cost):
    print(f"{w:5.1f} kg remote={r!s:5} cost={c:5.1f}")
```

```text
  0.4 kg remote=False cost=  3.0
  1.8 kg remote=True  cost= 11.0
  4.5 kg remote=False cost=  6.0
 12.0 kg remote=True  cost= 17.0
 25.0 kg remote=True  cost= 22.0
```

The heaviest parcel would cost 25 (20 plus the remote surcharge), but the cap brings it down to 22.

## Which tool when

| Task | Tool |
|---|---|
| Two outcomes | `np.where(cond, a, b)` |
| Several outcomes | `np.select(conds, choices, default)` |
| Limit to a range | `np.clip(a, low, high)` |
| Change only matching elements in place | `a[mask] = value` |
| Number ranges into bands | `np.searchsorted`, `np.digitize` or `pd.cut` |

## Common mistakes

- **Using Python `if` on an array**, which raises "truth value is ambiguous". Use `np.where`.
- **Putting broad conditions first in `np.select`**, so specific cases never match.
- **Forgetting the default in `np.select`**, which is 0 and gives odd results for text labels.
- **Ignoring `nan`**, which fails every comparison silently.
- **Nesting many `np.where` calls** instead of one readable `np.select`.

## Summary

- `np.where(cond, a, b)` chooses element by element; with one argument it returns positions.
- `np.select` handles many cases; the first true condition wins and `default` covers the rest.
- `np.clip` limits values to a range; `None` means no limit on that side.
- Convert conditions to 0/1 flags with `astype(int)` to count and combine them.
- Handle `nan` explicitly with `np.isnan`.
