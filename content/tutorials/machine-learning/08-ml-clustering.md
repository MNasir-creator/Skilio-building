---
title: Clustering with k-means
summary: Find groups in data without labels using k-means, choose the number of clusters with inertia and the silhouette score, and describe what each cluster means.
chapter: Unsupervised learning
minutes: 13
quiz:
  - q: "What does k-means need you to choose before it runs?"
    kind: single
    options: ["The number of clusters", "The label of every row", "The test set"]
    correct: [0]
    explain: "k is the number of clusters. There are no labels in clustering, and there is no right answer to test against."
  - q: "Inertia always goes down as k goes up. So how do you use it to choose k?"
    kind: single
    options: ["Look for the 'elbow' where adding clusters stops helping much", "Pick the k with the lowest inertia", "Pick k = 2 always"]
    correct: [0]
    explain: "With k equal to the number of rows, inertia is 0, which is useless. The elbow shows where extra clusters bring only small gains."
  - q: "Why should features be scaled before k-means?"
    kind: single
    options: ["k-means uses distances, so large-valued features would dominate", "k-means only accepts values between 0 and 1", "Scaling picks the number of clusters"]
    correct: [0]
    explain: "Like k-NN, k-means measures distance. Without scaling, a feature in thousands outweighs one in single digits."
  - q: "A silhouette score close to 1 means..."
    kind: single
    options: ["Points are much closer to their own cluster than to the next one", "The clusters overlap heavily", "There is only one cluster"]
    correct: [0]
    explain: "The silhouette compares the distance to a point's own cluster with the distance to the nearest other cluster. Near 1 is well separated; near 0 is overlapping."
---
Everything so far has been **supervised**: each training row had the right answer. Often you have no answers at all. A shop has thousands of customers and wants to know which **kinds** of customer it has, so it can treat them differently. Nobody has labelled them. **Clustering** finds groups of similar rows by itself. This page uses the most popular clustering method, **k-means**.

## How k-means works

You choose `k`, the number of clusters. Then:

1. Pick `k` starting points, called **centroids** (scikit-learn chooses them in a smart way called k-means++).
2. Assign every row to its nearest centroid.
3. Move each centroid to the average (mean) of the rows assigned to it.
4. Repeat steps 2 and 3 until the assignments stop changing.

The result is `k` groups in which every row is closer to its own centroid than to any other. Because the starting points are random, `random_state` makes the result repeatable, and `n_init` runs the whole process several times and keeps the best result.

## Customer segments

We create a **Sample** dataset of 300 customers with two features: how many orders they placed last year and their average order value. In reality we would not know the groups; here we built them in so we can check the answer.

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(5)
groups = [
    (100, 3, 1, 25, 6),     # (customers, mean orders, sd, mean value, sd)
    (120, 20, 4, 30, 6),
    (80, 8, 2, 140, 20),
]
rows = []
for size, orders, orders_sd, value, value_sd in groups:
    rows.append(pd.DataFrame({
        "orders": rng.normal(orders, orders_sd, size).clip(1).round(),
        "avg_value": rng.normal(value, value_sd, size).clip(5).round(2),
    }))
customers = pd.concat(rows, ignore_index=True)
print(customers.describe().round(1))
```

```text
       orders  avg_value
count   300.0      300.0
mean     11.1       57.0
std       7.9       49.4
min       1.0       10.7
25%       3.0       25.7
50%       9.0       31.4
75%      19.0      100.4
max      31.0      174.1
```

The two columns are on very different scales (orders up to about 30, values up to about 175), so we scale them first, then run k-means with `k=3`:

```python
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(5)
groups = [(100, 3, 1, 25, 6), (120, 20, 4, 30, 6), (80, 8, 2, 140, 20)]
customers = pd.concat([
    pd.DataFrame({
        "orders": rng.normal(o, osd, n).clip(1).round(),
        "avg_value": rng.normal(v, vsd, n).clip(5).round(2),
    })
    for n, o, osd, v, vsd in groups
], ignore_index=True)

model = make_pipeline(StandardScaler(), KMeans(n_clusters=3, n_init=10, random_state=0))
customers["cluster"] = model.fit_predict(customers[["orders", "avg_value"]])
print(customers["cluster"].value_counts().sort_index())
print(customers.groupby("cluster")[["orders", "avg_value"]].mean().round(1))
```

```text
cluster
0    116
1     79
2    105
Name: count, dtype: int64
         orders  avg_value
cluster                   
0          20.1       30.5
1           8.3      137.2
2           3.2       26.0
```

`fit_predict` trains the model and returns the cluster number of every row. The numbers 0, 1 and 2 are only names; they have no order or meaning. The meaning comes from you, by describing each cluster with the **original** (unscaled) features:

- cluster 2 orders rarely (about 3 times) and spends little per order: **occasional shoppers**;
- cluster 0 orders often (about 20 times) with small baskets: **loyal regulars**;
- cluster 1 orders about 8 times a year but spends a lot each time (about 137): **big-ticket buyers**.

The cluster sizes (116, 79 and 105) are close to the groups we built in (120, 80 and 100). A few customers at the edges of the regulars and the occasional shoppers ended up in the neighbouring group, which is normal where groups touch.

Giving clusters clear names and describing them with averages, as in the table, is what makes clustering useful to a business.

## Seeing the clusters

With two features we can draw the result:

```python
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(5)
groups = [(100, 3, 1, 25, 6), (120, 20, 4, 30, 6), (80, 8, 2, 140, 20)]
customers = pd.concat([
    pd.DataFrame({
        "orders": rng.normal(o, osd, n).clip(1).round(),
        "avg_value": rng.normal(v, vsd, n).clip(5).round(2),
    })
    for n, o, osd, v, vsd in groups
], ignore_index=True)
model = make_pipeline(StandardScaler(), KMeans(n_clusters=3, n_init=10, random_state=0))
customers["cluster"] = model.fit_predict(customers[["orders", "avg_value"]])

colours = ["#047857", "#d97706", "#6d28d9"]
markers = ["o", "s", "^"]
fig, ax = plt.subplots(figsize=(7, 4.5))
for c in range(3):
    part = customers[customers["cluster"] == c]
    ax.scatter(part["orders"], part["avg_value"], s=18, alpha=0.7,
               color=colours[c], marker=markers[c], label=f"cluster {c}")
ax.set_xlabel("orders last year")
ax.set_ylabel("average order value (USD)")
ax.set_title("Three customer segments found by k-means")
ax.legend()
fig.savefig("ml-kmeans-clusters.png")
print("saved")
```

```text
saved
```

![Scatter plot with three clear groups: few orders and low value at the bottom left, many orders and low value at the bottom right, and few orders with high value at the top](/tutorials/charts/ml-kmeans-clusters.svg)

Each cluster has both its own colour and its own marker shape, so the chart also works for readers who cannot tell the colours apart.

## Choosing k

In real data you do not know how many groups there are. Two common tools help:

- **Inertia** (`model.inertia_`): the sum of squared distances from each row to its centroid. Lower means tighter clusters. It **always** decreases as `k` grows, so do not simply pick the lowest. Look for the **elbow**: the `k` after which the decrease becomes small.
- **Silhouette score**: for each row, compares the average distance to its own cluster with the average distance to the nearest other cluster. It ranges from −1 to 1; higher is better, and it does not automatically improve with more clusters.

```python
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(5)
groups = [(100, 3, 1, 25, 6), (120, 20, 4, 30, 6), (80, 8, 2, 140, 20)]
customers = pd.concat([
    pd.DataFrame({
        "orders": rng.normal(o, osd, n).clip(1).round(),
        "avg_value": rng.normal(v, vsd, n).clip(5).round(2),
    })
    for n, o, osd, v, vsd in groups
], ignore_index=True)
X = StandardScaler().fit_transform(customers)

for k in range(2, 7):
    km = KMeans(n_clusters=k, n_init=10, random_state=0).fit(X)
    print(f"k={k}  inertia={km.inertia_:7.1f}  silhouette={silhouette_score(X, km.labels_):.3f}")
```

```text
k=2  inertia=  297.3  silhouette=0.554
k=3  inertia=   50.0  silhouette=0.776
k=4  inertia=   33.5  silhouette=0.693
k=5  inertia=   24.9  silhouette=0.606
k=6  inertia=   19.3  silhouette=0.591
```

Inertia falls sharply up to `k=3` and much more slowly afterwards: that is the elbow. The silhouette score is also highest at `k=3`. Both point to the three groups we built in. On real data the signals are rarely this clean, and the final choice also depends on what is useful: five segments a marketing team can act on beat twelve they cannot.

## Assigning new customers

A fitted k-means model can place new rows into the existing clusters with `predict`, which is how segments are used in practice, for example to pick which email a new customer receives:

```python
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(5)
groups = [(100, 3, 1, 25, 6), (120, 20, 4, 30, 6), (80, 8, 2, 140, 20)]
customers = pd.concat([
    pd.DataFrame({
        "orders": rng.normal(o, osd, n).clip(1).round(),
        "avg_value": rng.normal(v, vsd, n).clip(5).round(2),
    })
    for n, o, osd, v, vsd in groups
], ignore_index=True)
model = make_pipeline(StandardScaler(), KMeans(n_clusters=3, n_init=10, random_state=0))
model.fit(customers)

centres = customers.groupby(model.predict(customers)).mean().round(1)
new = pd.DataFrame({"orders": [22, 7], "avg_value": [28.0, 150.0]})
for cluster, row in zip(model.predict(new), new.itertuples(index=False)):
    print(f"{row.orders} orders, {row.avg_value} per order -> cluster {cluster}",
          f"(cluster average: {centres.loc[cluster, 'orders']} orders, {centres.loc[cluster, 'avg_value']} per order)")
```

```text
22 orders, 28.0 per order -> cluster 0 (cluster average: 20.1 orders, 30.5 per order)
7 orders, 150.0 per order -> cluster 1 (cluster average: 8.3 orders, 137.2 per order)
```

## Limits of k-means

- It assumes clusters are roughly **round** and of similar size. Long, curved or very uneven groups confuse it; methods such as DBSCAN handle those better.
- **Every** row is forced into a cluster, including outliers.
- Results depend on scaling and on which features you include. Different features give different, equally "correct" segments.
- There is no accuracy to check against. Judge clusters by whether they are stable (similar with another `random_state`) and useful.

## Common mistakes

- **Not scaling the features.** The largest-valued column decides the clusters.
- **Treating cluster numbers as meaningful.** Cluster 2 is not "more" than cluster 1, and the numbers can change between runs.
- **Choosing k by the lowest inertia.** It always falls with more clusters; use the elbow and the silhouette score.
- **Stopping at the cluster numbers.** Describe each cluster with the original features and give it a name people understand.

## Summary

- Clustering finds groups in data without labels; k-means assigns each row to the nearest of `k` centroids and moves the centroids to the cluster means.
- Scale features first, and set `random_state` and `n_init` for repeatable, stable results.
- Choose `k` with the inertia elbow and the silhouette score, plus common sense about what is useful.
- Describe and name clusters with the original features, and use `predict` to assign new rows.
