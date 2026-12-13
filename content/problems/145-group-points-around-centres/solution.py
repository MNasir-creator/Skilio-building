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
