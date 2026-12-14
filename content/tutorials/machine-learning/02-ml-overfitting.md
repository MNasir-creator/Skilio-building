---
title: Overfitting, underfitting and validation
summary: Why a model that is perfect on its training data can fail on new data, how to spot overfitting and underfitting, and how a validation set helps you choose model settings.
chapter: Getting started
minutes: 12
quiz:
  - q: "A model scores 1.00 on training data and 0.70 on test data. What is the most likely problem?"
    kind: single
    options: ["Overfitting", "Underfitting", "The test set is too large"]
    correct: [0]
    explain: "A big gap between a very high training score and a lower test score means the model memorised the training data instead of learning general patterns."
  - q: "A model scores 0.60 on training data and 0.58 on test data, and better models reach 0.90. What is the problem?"
    kind: single
    options: ["Underfitting", "Overfitting", "Data leakage"]
    correct: [0]
    explain: "Both scores are low and close together: the model is too simple to capture the pattern."
  - q: "In k-nearest neighbours, which setting gives the most complex (most flexible) model?"
    kind: single
    options: ["n_neighbors=1", "n_neighbors=15", "n_neighbors=50"]
    correct: [0]
    explain: "With k=1 every training point decides its own neighbourhood, so the model follows every bit of noise."
  - q: "Why should you not choose model settings by looking at the test score?"
    kind: single
    options: ["The test score then becomes too optimistic", "It is slower", "scikit-learn does not allow it"]
    correct: [0]
    explain: "If you pick whatever does best on the test set, you have tuned to that set. Use a validation set or cross-validation to choose, and touch the test set once at the end."
---
On the previous page the model scored about 97% on flowers it had never seen. It will not always be that easy. The biggest danger in machine learning is a model that looks brilliant on the data it trained on and then fails on new data. This page explains why that happens and how to catch it.

## Memorising versus learning

Imagine a student who memorises every answer in last year's exam paper. They score 100% on that paper but cannot answer a new question. That is **overfitting**: the model has learned the noise and accidents of its training data instead of the general pattern.

The opposite problem is a student who only learned one rule ("the answer is usually C"). They do badly on every paper, old or new. That is **underfitting**: the model is too simple to capture the pattern at all.

| | Training score | Test score | Fix |
|---|---|---|---|
| Underfitting | Low | Low | More flexible model, better features |
| Good fit | High | Close to training | Keep it |
| Overfitting | Very high | Clearly lower | Simpler model, more data, regularisation |

## Seeing overfitting with k-NN

The setting `n_neighbors` (k) controls how flexible k-NN is. With `k=1`, each prediction copies the single closest training point, so the model can fit every training point perfectly, noise included. With a large `k`, each prediction is an average over many points, so the model is smooth and simple.

We use `make_classification` to create a noisy, harder dataset of 400 rows. `flip_y=0.1` deliberately gives about 10% of rows a random wrong label, like real messy data.

```python
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier

X, y = make_classification(
    n_samples=400, n_features=6, n_informative=3,
    flip_y=0.1, random_state=0,
)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=0
)

for k in [1, 5, 15, 51, 151]:
    model = KNeighborsClassifier(n_neighbors=k).fit(X_train, y_train)
    train = model.score(X_train, y_train)
    test = model.score(X_test, y_test)
    print(f"k={k:<4} train={train:.2f}  test={test:.2f}")
```

```text
k=1    train=1.00  test=0.80
k=5    train=0.89  test=0.85
k=15   train=0.85  test=0.86
k=51   train=0.81  test=0.82
k=151  train=0.63  test=0.63
```

Read the table from top to bottom:

- With `k=1` the training score is a perfect 1.00, because each training point is its own nearest neighbour. The test score is much lower. That is overfitting.
- In the middle the training score drops but the test score is at its best. The model has stopped memorising noise.
- With a very large `k` both scores fall again. Each prediction now averages over a big part of the data and the model becomes too simple. That is underfitting.

## Drawing the curve

A chart of both scores against the setting is called a **validation curve**. It makes the pattern easy to see:

```python
import matplotlib.pyplot as plt
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier

X, y = make_classification(
    n_samples=400, n_features=6, n_informative=3,
    flip_y=0.1, random_state=0,
)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=0
)

ks = list(range(1, 152, 5))
train_scores, test_scores = [], []
for k in ks:
    model = KNeighborsClassifier(n_neighbors=k).fit(X_train, y_train)
    train_scores.append(model.score(X_train, y_train))
    test_scores.append(model.score(X_test, y_test))

fig, ax = plt.subplots(figsize=(7, 4))
ax.plot(ks, train_scores, label="training", color="#9ca3af")
ax.plot(ks, test_scores, label="test", color="#047857", linewidth=2)
ax.set_xlabel("n_neighbors (left = more complex)")
ax.set_ylabel("accuracy")
ax.set_title("Too flexible on the left, too simple on the right")
ax.legend()
fig.savefig("ml-validation-curve.png")

best = ks[test_scores.index(max(test_scores))]
print("best k:", best, "test accuracy:", round(max(test_scores), 3))
```

```text
best k: 11 test accuracy: 0.875
```

![Training accuracy starts at 1.0 and falls as k grows; test accuracy rises, peaks at about 0.87 for k between 10 and 30, then falls slowly until both lines meet near 0.63](/tutorials/charts/ml-validation-curve.svg)

The gap between the grey and green lines on the left is overfitting. On the far right both lines drop together, which is underfitting. The best models sit in between.

## Why you need a validation set

There is a trap in what we just did. We chose the best `k` by looking at the **test** score. Now the test score is no longer an honest estimate, because we picked the setting that happened to suit those particular test rows. If you try enough settings, one will look good on the test set by luck.

The fix is a third set. Split the data into three parts:

- **Training set**: the model learns from it.
- **Validation set**: you compare settings and models on it.
- **Test set**: you use it **once**, at the very end, to report the final score.

```python
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier

X, y = make_classification(
    n_samples=400, n_features=6, n_informative=3,
    flip_y=0.1, random_state=0,
)
# First keep 20% aside as the final test set.
X_rest, X_test, y_rest, y_test = train_test_split(X, y, test_size=0.2, random_state=4)
# Split the rest into training (75%) and validation (25%).
X_train, X_val, y_train, y_val = train_test_split(X_rest, y_rest, test_size=0.25, random_state=4)
print(len(X_train), len(X_val), len(X_test))

best_k, best_score = None, 0
for k in [1, 5, 15, 31, 51]:
    score = KNeighborsClassifier(n_neighbors=k).fit(X_train, y_train).score(X_val, y_val)
    if score > best_score:
        best_k, best_score = k, score
print("chosen k:", best_k, "validation accuracy:", round(best_score, 3))

final = KNeighborsClassifier(n_neighbors=best_k).fit(X_rest, y_rest)
print("final test accuracy:", round(final.score(X_test, y_test), 3))
```

```text
240 80 80
chosen k: 5 validation accuracy: 0.887
final test accuracy: 0.863
```

After choosing `k` we retrain on training plus validation (`X_rest`), because more data usually helps, and only then look at the test set. Be careful with one small validation set: it is noisy. With 80 validation rows, a different `random_state` for the split can choose a different `k`, and on some splits even `k=1` wins by luck. A page later in this course shows **cross-validation**, which does the validation step more reliably by repeating it on several different splits and averaging.

## Other ways to fight overfitting

- **More data.** Noise averages out when there are more examples.
- **Simpler models.** Fewer settings to tune, shallower trees, larger k.
- **Fewer, better features.** Columns that are pure noise give the model more ways to memorise.
- **Regularisation.** Many models have a setting that penalises complexity; you will meet it with logistic regression.

## Common mistakes

- **Celebrating a training score of 100%.** On noisy data it is almost always overfitting.
- **Tuning on the test set.** Every look at the test set while choosing settings makes it less honest.
- **Comparing models on different splits.** Use the same `random_state` so differences come from the models, not the split.
- **Reading too much into small differences.** On 80 test rows, one more correct prediction changes accuracy by more than 1 percentage point.

## Summary

- Overfitting: very good on training data, clearly worse on new data. Underfitting: poor on both.
- Model settings such as k in k-NN control flexibility; a validation curve shows the best balance.
- Choose settings on a validation set and report the test score only once, at the end.
- More data, simpler models, better features and regularisation all reduce overfitting.
