## What the problem asks

Implement k-means: a classic machine-learning algorithm that splits data into `k` groups. Each round, points go to their nearest centre, and centres move to the middle of their points. It always settles down eventually.

## Step 1: all distances at once

Exactly as in the "distances between two sets of points" problem:

```python
dist = ((pts[:, None, :] - ctr[None, :, :]) ** 2).sum(axis=2)   # shape (n, k)
```

We can skip the square root: the nearest centre is the same for squared distances.

`label = dist.argmin(axis=1)` gives, for every point, the position of its nearest centre. `argmin` returns the **first** smallest value, which is exactly the tie rule.

## Step 2: averages per group without a loop

- `np.add.at(sums, label, pts)` adds each point to the row `sums[label[i]]`. (A plain `sums[label] += pts` would be wrong: when the same label repeats, NumPy applies only one of the additions. `np.add.at` applies all of them.)
- `np.bincount(label, minlength=k)` counts the points in each group.
- Divide only where the count is above 0 (boolean mask `used`); empty groups keep their old centre.

## Step 3: stop when nothing moves

Compare the new and old centres. If they are the same, further rounds would change nothing, so stop. Otherwise continue, at most `max_rounds` times.

## Walk through an example

Centres (0, 0) and (10, 10). Points (1,1), (1,2) are nearer the first; (8,8), (9,8) the second. New centres: (1, 1.5) and (8.5, 8). The next round assigns the same groups, so the centres do not move → stop.

## Common mistakes

- `sums[label] += pts` (loses repeated additions).
- Dividing by zero for an empty group.
- Changing the order of the centres.

## Full solution

```python
import numpy as np


def settle_centres(points, centres, max_rounds):
    pts = np.asarray(points, dtype=float)
    ctr = np.asarray(centres, dtype=float)
    k = len(ctr)
    for _ in range(max_rounds):
        dist = ((pts[:, None, :] - ctr[None, :, :]) ** 2).sum(axis=2)
        label = dist.argmin(axis=1)
        sums = np.zeros_like(ctr)
        np.add.at(sums, label, pts)
        counts = np.bincount(label, minlength=k)
        new = ctr.copy()
        used = counts > 0
        new[used] = sums[used] / counts[used][:, None]
        if np.allclose(new, ctr, rtol=0, atol=1e-12):
            break
        ctr = new
    return ctr.tolist()
```

## How fast is it?

- **Time:** O(rounds × n × k × d).
- **Extra memory:** O(n × k × d) for the distance step.
