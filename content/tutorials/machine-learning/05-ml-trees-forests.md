---
title: Decision trees and random forests
summary: How decision trees split data with yes/no questions, why deep trees overfit, how random forests combine many trees into a stronger model, and how to read feature importances.
chapter: Supervised learning
minutes: 14
quiz:
  - q: "What does max_depth control in a decision tree?"
    kind: single
    options: ["How many yes/no questions can be asked in a row", "How many trees are trained", "How many features are used"]
    correct: [0]
    explain: "Depth is the longest chain of questions from the root to a leaf. A deeper tree is more flexible and more likely to overfit."
  - q: "A tree with no depth limit scores 1.00 on training data. Why is that not good news?"
    kind: single
    options: ["It has probably memorised the training data", "Trees cannot reach 1.00", "It means the test score will also be 1.00"]
    correct: [0]
    explain: "An unlimited tree keeps splitting until every leaf is pure, so it fits the noise too. The test score is what matters."
  - q: "How does a random forest make a prediction for classification?"
    kind: single
    options: ["Many trees, each trained on a random sample, vote", "One very deep tree decides", "It averages the features"]
    correct: [0]
    explain: "Each tree sees a bootstrap sample of rows and random subsets of features. Their errors partly cancel out when they vote."
  - q: "Feature importance in a random forest tells you..."
    kind: single
    options: ["How much each feature helped the trees' splits", "That the feature causes the target", "The coefficient of each feature"]
    correct: [0]
    explain: "Importance measures usefulness for prediction in this model, not cause and effect."
---
Linear models draw straight lines. Many real patterns are not straight: "customers under 25 **and** on the cheap plan cancel often, but only in their first three months". **Decision trees** capture rules like this naturally, and **random forests**, which combine hundreds of trees, are among the most reliable models for table-shaped data.

## A tree is a series of questions

A decision tree asks yes/no questions about the features, one after another, like a game of twenty questions. Each answer moves you down a branch until you reach a **leaf**, which gives the prediction.

We train a small tree on the iris flowers and print its rules:

```python
from sklearn.datasets import load_iris
from sklearn.tree import DecisionTreeClassifier, export_text

iris = load_iris()
tree = DecisionTreeClassifier(max_depth=2, random_state=0)
tree.fit(iris.data, iris.target)
print(export_text(tree, feature_names=list(iris.feature_names)))
```

```text
|--- petal width (cm) <= 0.80
|   |--- class: 0
|--- petal width (cm) >  0.80
|   |--- petal width (cm) <= 1.75
|   |   |--- class: 1
|   |--- petal width (cm) >  1.75
|   |   |--- class: 2
```

Read it from the top. The first question is "is petal width at most 0.80 cm?". If yes, the flower is class 0 (setosa), with no more questions needed. If no, the tree asks a second question about petal width (at most 1.75 cm?) to separate class 1 (versicolor) from class 2 (virginica). These rules are easy to explain to people who do not know any machine learning, which is a big advantage of small trees.

## How the tree chooses a question

At each step the tree tries many possible questions (every feature, every split point) and picks the one that makes the two groups **purest**, meaning each group is as close as possible to containing only one class. The usual purity measure for classification is **Gini impurity**: 0 for a group with one class, higher for mixed groups. For regression trees, the tree picks the split that reduces the squared error most.

You do not need to calculate any of this yourself. What matters is the consequence: the tree keeps splitting until it is told to stop.

## Deep trees overfit

Without limits, a tree keeps asking questions until every leaf contains just one class, even if that means making a leaf for a single noisy row. That is overfitting in its purest form. We use the breast-cancer dataset that comes with scikit-learn: 569 tumours, 30 measurements, and whether each is malignant or benign.

```python
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = load_breast_cancer(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=1, stratify=y
)

for depth in [1, 2, 3, 5, None]:
    tree = DecisionTreeClassifier(max_depth=depth, random_state=0).fit(X_train, y_train)
    print(f"max_depth={str(depth):<5} leaves={tree.get_n_leaves():>2}  "
          f"train={tree.score(X_train, y_train):.3f}  test={tree.score(X_test, y_test):.3f}")
```

```text
max_depth=1     leaves= 2  train=0.922  test=0.906
max_depth=2     leaves= 4  train=0.962  test=0.947
max_depth=3     leaves= 7  train=0.970  test=0.953
max_depth=5     leaves=13  train=0.992  test=0.947
max_depth=None  leaves=16  train=1.000  test=0.947
```

`max_depth=None` means "no limit". That tree grows 16 leaves and scores a perfect 1.000 on training data, but on the test set it does slightly worse (0.947) than the tree with `max_depth=3` and only 7 leaves (0.953). The extra leaves learned noise, not pattern. Settings that limit a tree, such as `max_depth`, `min_samples_leaf` (the smallest allowed leaf) and `max_leaf_nodes`, are the main way to control overfitting.

A second weakness: a single tree is **unstable**. Change a few training rows and the first question can change, and with it the whole tree.

## Random forests: many trees vote

A **random forest** fixes both problems by training many trees, each slightly different, and combining them:

1. Each tree is trained on a **bootstrap sample**: rows drawn at random with replacement from the training set, so each tree sees a slightly different dataset.
2. At each split, each tree only considers a **random subset of the features**, so the trees do not all ask the same questions.
3. For classification the trees **vote**; for regression their predictions are **averaged**.

Each individual tree overfits in its own way, but their mistakes point in different directions and partly cancel out. The idea of combining many models is called an **ensemble**.

One split can be lucky or unlucky, so we compare a single unlimited tree with a forest of 200 trees on ten different random splits and look at the average and the spread:

```python
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = load_breast_cancer(return_X_y=True)
tree_scores, forest_scores = [], []
for split in range(10):
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.3, random_state=split, stratify=y
    )
    tree = DecisionTreeClassifier(random_state=0).fit(X_train, y_train)
    forest = RandomForestClassifier(n_estimators=200, random_state=0).fit(X_train, y_train)
    tree_scores.append(tree.score(X_test, y_test))
    forest_scores.append(forest.score(X_test, y_test))

print("single tree: mean", round(np.mean(tree_scores), 3), " worst", round(min(tree_scores), 3))
print("forest:      mean", round(np.mean(forest_scores), 3), " worst", round(min(forest_scores), 3))
print("trees in the last forest:", len(forest.estimators_))
```

```text
single tree: mean 0.93  worst 0.889
forest:      mean 0.961  worst 0.947
trees in the last forest: 200
```

The forest is more accurate on average, and its worst split is much better than the single tree's worst split. That second point is the stability we wanted: the forest depends far less on which rows happened to land in the training set.

`n_estimators` is the number of trees. More trees never make a forest overfit more; they just take longer, and after a few hundred the gain is usually tiny. The forest's `random_state` makes the random samples repeatable.

## Feature importance

Forests can tell you which features they relied on most. `feature_importances_` measures how much each feature reduced impurity across all the splits in all the trees. The values add up to 1.

```python
import pandas as pd
from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import RandomForestClassifier

data = load_breast_cancer()
forest = RandomForestClassifier(n_estimators=200, random_state=0)
forest.fit(data.data, data.target)

importance = pd.Series(forest.feature_importances_, index=data.feature_names)
print(importance.sort_values(ascending=False).head(5).round(3))
print("sum of all importances:", round(importance.sum(), 3))
```

```text
worst concave points    0.137
worst perimeter         0.126
worst radius            0.123
worst area              0.111
mean concave points     0.094
dtype: float64
sum of all importances: 1.0
```

Features about tumour size and concave points matter most here. Use importances to understand and explain a model, and to find features you could drop, but be careful:

- Importance is about **this model's predictions**, not about cause and effect.
- When two features are strongly correlated (like `mean radius` and `mean perimeter`), the importance is split between them, so each can look less important than it really is.
- Impurity-based importance can favour features with many different values. `sklearn.inspection.permutation_importance`, which measures how much the test score drops when a feature's values are shuffled, is a more reliable alternative.

## Trees for regression

Everything above also works for numbers: `DecisionTreeRegressor` and `RandomForestRegressor` predict the average target of the training rows in each leaf. Unlike linear regression, they can follow curves and thresholds without you creating special features. They also have a limitation: a tree can never predict a value outside the range it saw in training, so it cannot extrapolate a trend.

```python
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression

rng = np.random.default_rng(0)
x = rng.uniform(0, 10, 200).reshape(-1, 1)
y = np.sin(x).ravel() * 10 + rng.normal(0, 1, 200)   # a curve, not a line

for model in [LinearRegression(), RandomForestRegressor(n_estimators=100, random_state=0)]:
    model.fit(x, y)
    print(f"{type(model).__name__:<22} R² on training curve: {model.score(x, y):.2f}  "
          f"prediction at x=20: {model.predict([[20]])[0]:.1f}")
```

```text
LinearRegression       R² on training curve: 0.00  prediction at x=20: -0.3
RandomForestRegressor  R² on training curve: 0.99  prediction at x=20: -5.0
```

The forest follows the wave that the straight line cannot. But at `x=20`, far outside the training range of 0 to 10, it simply repeats what it learned near `x=10`. (These R² values are on the training data, just to show the fit; for real model comparison, use a test set.)

## Common mistakes

- **Leaving a single tree unlimited.** Set `max_depth` or `min_samples_leaf`, or use a forest.
- **Treating feature importance as causation.**
- **Scaling features for trees.** Trees only ask "is this value above a threshold?", so scaling makes no difference. It is harmless but unnecessary.
- **Expecting trees to extrapolate.** They predict within the range of the training targets.

## Summary

- A decision tree predicts by asking a series of yes/no questions; small trees are easy to explain.
- Deep trees overfit; `max_depth` and `min_samples_leaf` limit them.
- A random forest trains many trees on random samples of rows and features and combines their votes, which is more accurate and more stable.
- `feature_importances_` shows which features a forest relied on, not what causes the target.
- Tree models follow curves and thresholds but cannot extrapolate beyond their training data.
