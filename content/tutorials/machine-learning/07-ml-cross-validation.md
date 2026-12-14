---
title: Cross-validation and tuning
summary: Get reliable scores with k-fold cross-validation, compare models fairly, and tune hyperparameters with GridSearchCV while keeping a final test set untouched.
chapter: Building better models
minutes: 14
quiz:
  - q: "In 5-fold cross-validation, how many times is a model trained?"
    kind: single
    options: ["5", "1", "25"]
    correct: [0]
    explain: "The data is split into 5 folds. Each fold is the validation set once while the model trains on the other 4, so the model is trained 5 times."
  - q: "Why is cross-validation more reliable than one train/validation split?"
    kind: single
    options: ["Every row is used for validation once, and the scores are averaged", "It uses more features", "It removes noise from the data"]
    correct: [0]
    explain: "One split can be lucky or unlucky. Averaging over several splits gives a steadier estimate and also shows how much the score varies."
  - q: "What is a hyperparameter?"
    kind: single
    options: ["A setting you choose before training, like max_depth", "A coefficient the model learns", "A column of the data"]
    correct: [0]
    explain: "Hyperparameters control how the model learns; parameters such as coefficients are learned from the data."
  - q: "After GridSearchCV finds the best settings, where should you report the final score?"
    kind: single
    options: ["On a test set that the search never saw", "The best cross-validation score is enough", "On the training data"]
    correct: [0]
    explain: "The best CV score is slightly optimistic, because it was selected as the maximum of many tries. An untouched test set gives the honest final number."
---
On the overfitting page you saw that a single validation set of 80 rows is noisy: a different random split could choose a different setting. **Cross-validation** fixes this by repeating the split several times and averaging. It is the standard way to compare models and to tune their settings.

## k-fold cross-validation

In **k-fold cross-validation** the data is cut into `k` equal parts called **folds** (5 is the usual choice):

1. Train on folds 2 to 5, validate on fold 1.
2. Train on folds 1 and 3 to 5, validate on fold 2.
3. ...and so on, until every fold has been the validation set once.

You get `k` scores. Their **mean** is the estimate of the model's performance, and their **spread** (standard deviation) shows how much it depends on the particular split. Every row is used for validation exactly once and for training `k − 1` times, so no data is wasted.

`cross_val_score` does all of this in one line:

```python
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_breast_cancer(return_X_y=True)
model = make_pipeline(StandardScaler(), LogisticRegression())

scores = cross_val_score(model, X, y, cv=5)
print("fold scores:", scores.round(3))
print(f"mean {scores.mean():.3f}, standard deviation {scores.std():.3f}")
```

```text
fold scores: [0.982 0.982 0.974 0.974 0.991]
mean 0.981, standard deviation 0.007
```

Note that the scaler is **inside** the pipeline. In each of the five rounds, the pipeline fits the scaler on the four training folds only. If you scaled all the data first and then cross-validated, every validation fold would have helped compute the means: leakage.

For classification, `cv=5` automatically uses **stratified** folds, so each fold has the same mix of classes as the whole dataset.

## Comparing models fairly

Because every model is scored on the same five folds, cross-validation is a fair way to compare models:

```python
from sklearn.datasets import load_breast_cancer
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_breast_cancer(return_X_y=True)
folds = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
models = {
    "baseline": DummyClassifier(),
    "k-NN": make_pipeline(StandardScaler(), KNeighborsClassifier()),
    "logistic": make_pipeline(StandardScaler(), LogisticRegression()),
    "forest": RandomForestClassifier(n_estimators=200, random_state=0),
}
for name, model in models.items():
    scores = cross_val_score(model, X, y, cv=folds)
    print(f"{name:<9} {scores.mean():.3f} ± {scores.std():.3f}")
```

```text
baseline  0.627 ± 0.004
k-NN      0.965 ± 0.021
logistic  0.979 ± 0.014
forest    0.967 ± 0.019
```

`StratifiedKFold(shuffle=True, random_state=0)` shuffles the rows before cutting them into folds, in a repeatable way. Passing the same `folds` object to every model guarantees they are tested on exactly the same splits.

All three real models beat the baseline (which always predicts the more common class) by a wide margin. Logistic regression has the highest mean, but k-NN and the forest are within about one standard deviation of it. When two models are this close, treat them as equally good and prefer the simpler, faster or easier-to-explain one.

## Hyperparameters

Settings such as `n_neighbors`, `max_depth` and `n_estimators` are **hyperparameters**: you choose them before training. The numbers a model learns during training, such as coefficients and split points, are its **parameters**.

Choosing hyperparameters by hand is slow. `GridSearchCV` tries every combination you list, scores each one with cross-validation, and keeps the best:

```python
from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import GridSearchCV, train_test_split

X, y = load_breast_cancer(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=0, stratify=y
)

grid = {
    "max_depth": [3, 6, None],
    "min_samples_leaf": [1, 5],
}
search = GridSearchCV(
    RandomForestClassifier(n_estimators=100, random_state=0),
    grid, cv=5, scoring="accuracy",
)
search.fit(X_train, y_train)

print("combinations tried:", len(search.cv_results_["params"]))
print("best settings:", search.best_params_)
print("best CV accuracy:", round(search.best_score_, 3))
print("test accuracy:", round(search.score(X_test, y_test), 3))
```

```text
combinations tried: 6
best settings: {'max_depth': None, 'min_samples_leaf': 1}
best CV accuracy: 0.967
test accuracy: 0.947
```

The grid has 3 × 2 = 6 combinations and each is cross-validated 5 times, so 30 forests are trained, plus one final forest. After the search, `GridSearchCV` automatically retrains the best combination on the whole training set (`refit=True`), so `search` can be used like a normal model.

Here the search kept the default unlimited trees. On this data the forest's averaging already controls overfitting, so limiting the trees did not help. Notice the order of steps: the test set was split off **first** and was not touched during the search. The best CV score (0.967) was selected as the maximum of six tries, so it is slightly optimistic; the test score (0.947) is the honest final number.

## Tuning a whole pipeline

You can tune the preprocessing and the model together. Name each step's setting as `stepname__setting`, with a double underscore:

```python
from sklearn.datasets import load_wine
from sklearn.model_selection import GridSearchCV
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import MinMaxScaler, StandardScaler

X, y = load_wine(return_X_y=True)
pipe = Pipeline([("scale", StandardScaler()), ("knn", KNeighborsClassifier())])
grid = {
    "scale": [StandardScaler(), MinMaxScaler()],
    "knn__n_neighbors": [1, 5, 15],
    "knn__weights": ["uniform", "distance"],
}
search = GridSearchCV(pipe, grid, cv=5).fit(X, y)
print(search.best_params_)
print("best CV accuracy:", round(search.best_score_, 3))
```

```text
{'knn__n_neighbors': 15, 'knn__weights': 'uniform', 'scale': StandardScaler()}
best CV accuracy: 0.955
```

Even a whole step can be a choice in the grid, as `"scale"` is here. To keep this example short it searches all the data; in a real project you would split off a test set first, exactly as in the previous example.

## Choosing the scoring metric

`GridSearchCV` and `cross_val_score` use accuracy (classification) or R² (regression) by default. Pick the metric that matches the problem from the classification page, for example `scoring="recall"`, `scoring="f1"` or, for regression, `scoring="neg_mean_absolute_error"`. scikit-learn always maximises the score, so error metrics are given as negative numbers: −20,000 is better than −30,000.

## Grids get big quickly

Each extra setting multiplies the number of combinations. Five settings with four values each is 4⁵ = 1,024 combinations, times 5 folds: over 5,000 models. Two ways to keep it practical:

- Start with a coarse grid (a few values far apart), then search more finely around the best one.
- Use `RandomizedSearchCV`, which tries a fixed number of random combinations (`n_iter`) and often finds a good setting much faster.

## Common mistakes

- **Preprocessing outside the pipeline before cross-validation.** That is leakage, even if it is only a scaler.
- **Reporting the best CV score as the final result.** Report the score on an untouched test set.
- **Forgetting to shuffle** when the data is sorted (for example by date or by class). Use `StratifiedKFold(shuffle=True, random_state=...)` or `KFold(shuffle=True, ...)`.
- **Shuffling time series.** For data ordered in time, use `TimeSeriesSplit` so the model never trains on the future and validates on the past.
- **Huge grids.** Start coarse.

## Summary

- k-fold cross-validation trains `k` times, validates on each fold once and averages, giving a steadier score and its spread.
- Put all preprocessing in a pipeline so each fold is fitted without leakage.
- Hyperparameters are chosen before training; `GridSearchCV` tries combinations with cross-validation.
- Keep a test set out of the search and report its score as the final, honest number.
