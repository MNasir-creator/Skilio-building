---
title: What is machine learning?
summary: Features, targets and models, the difference between supervised and unsupervised learning, and your first scikit-learn model trained, tested and used for predictions.
chapter: Getting started
minutes: 12
quiz:
  - q: "In a model that predicts house prices from size and location, what is the target?"
    kind: single
    options: ["The house price", "The size", "The location"]
    correct: [0]
    explain: "The target (often called y) is the value the model learns to predict. Size and location are features (X)."
  - q: "Predicting whether an email is spam or not spam is..."
    kind: single
    options: ["Classification", "Regression", "Clustering"]
    correct: [0]
    explain: "The answer is one of a fixed set of labels, so it is classification. Regression predicts a number."
  - q: "Why do we keep a test set that the model never sees during training?"
    kind: single
    options: ["To estimate how well the model works on new data", "To make training faster", "Because scikit-learn requires two datasets"]
    correct: [0]
    explain: "A model can memorise its training data. Only data it has never seen gives an honest estimate of real-world performance."
  - q: "Which scikit-learn method trains a model?"
    kind: single
    options: ["fit", "predict", "score"]
    correct: [0]
    explain: "fit(X, y) learns from the data. predict(X) uses the trained model, and score(X, y) measures it."
  - q: "Grouping customers into similar groups when you have no labels is..."
    kind: single
    options: ["Unsupervised learning", "Supervised learning", "Regression"]
    correct: [0]
    explain: "With no target column the model has to find structure by itself. That is unsupervised learning, for example clustering."
---
A normal program follows rules that a person wrote: "if the amount is over 1,000, flag the payment". **Machine learning** turns this around. You give the computer examples with the right answers, and it finds the rules itself. Then it uses those rules on new examples it has never seen.

This course uses **scikit-learn**, the most widely used Python library for classic machine learning. It works on NumPy arrays and pandas DataFrames, so everything from the earlier courses carries over. You need the Python, NumPy and pandas courses first, and the statistics course helps.

## Features, target and model

Every supervised machine-learning problem has the same three parts:

- **Features** (called `X`): the information you know, for example a flower's petal length and width.
- **Target** (called `y`): the answer you want to predict, for example the flower's species.
- **Model**: a method that learns how `X` relates to `y`.

By convention `X` is a capital letter because it is a table (many columns), and `y` is lower case because it is one column.

Here is a small, made-up dataset of fruit. Each row is one fruit, with its weight in grams and a smoothness score from 1 to 10:

```python
import pandas as pd

fruit = pd.DataFrame({
    "weight": [150, 170, 140, 130, 160, 120, 180, 115, 175, 125],
    "smooth": [9, 8, 9, 3, 8, 4, 7, 2, 9, 3],
    "kind":   ["apple", "apple", "apple", "orange", "apple",
               "orange", "apple", "orange", "apple", "orange"],
})
X = fruit[["weight", "smooth"]]
y = fruit["kind"]
print(X.shape, y.shape)
print(y.value_counts())
```

```text
(10, 2) (10,)
kind
apple     6
orange    4
Name: count, dtype: int64
```

`X` has 10 rows and 2 columns. `y` has 10 values. Each row of `X` lines up with the same row of `y`.

## Types of machine learning

| Type | Has a target? | Example question | Example models |
|---|---|---|---|
| Classification | Yes, a label | Is this email spam? Which species is this flower? | Logistic regression, decision tree, k-NN |
| Regression | Yes, a number | What will this house sell for? | Linear regression, random forest |
| Clustering | No | Which customers behave alike? | k-means |

Classification and regression together are called **supervised learning**, because the training data includes the right answers, like a teacher supervising. Clustering is **unsupervised learning**: there is no answer column, and the model looks for structure by itself.

## The scikit-learn pattern

Every scikit-learn model works the same way, which makes it easy to try different ones:

1. Create the model: `model = SomeModel(settings)`.
2. Train it: `model.fit(X, y)`.
3. Use it: `model.predict(new_X)`.
4. Measure it: `model.score(X, y)`.

Our first model is **k-nearest neighbours** (k-NN). To classify a new fruit it finds the `k` training fruits that are closest to it and takes a vote. It is simple, but it shows the whole pattern:

```python
import pandas as pd
from sklearn.neighbors import KNeighborsClassifier

fruit = pd.DataFrame({
    "weight": [150, 170, 140, 130, 160, 120, 180, 115, 175, 125],
    "smooth": [9, 8, 9, 3, 8, 4, 7, 2, 9, 3],
    "kind":   ["apple", "apple", "apple", "orange", "apple",
               "orange", "apple", "orange", "apple", "orange"],
})
X = fruit[["weight", "smooth"]]
y = fruit["kind"]

model = KNeighborsClassifier(n_neighbors=3)
model.fit(X, y)

new_fruit = pd.DataFrame({"weight": [165, 118], "smooth": [8, 3]})
print(model.predict(new_fruit))
```

```text
['apple' 'orange']
```

A heavy, smooth fruit is called an apple, and a light, rough one an orange. The model was never told "apples are smooth"; it worked it out from the examples.

## Training and test sets

How good is the model? You might be tempted to measure it on the same data it learned from. That is like giving students the exam questions to study and then setting the same exam: a high score proves nothing.

Instead, split the data. The model learns from the **training set**, and you measure it on the **test set**, which it never saw. `train_test_split` does this randomly. `random_state` fixes the random choice so you get the same split each time you run the code.

We need more data for a fair test, so we use the **iris** dataset that comes with scikit-learn: 150 flowers, 4 measurements each, and 3 species.

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split

iris = load_iris(as_frame=True)
X = iris.data
y = iris.target
print(X.columns.tolist())
print(iris.target_names)

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=42, stratify=y
)
print(len(X_train), "training rows,", len(X_test), "test rows")
```

```text
['sepal length (cm)', 'sepal width (cm)', 'petal length (cm)', 'petal width (cm)']
['setosa' 'versicolor' 'virginica']
112 training rows, 38 test rows
```

`test_size=0.25` keeps a quarter of the rows for testing. `stratify=y` keeps the same mix of species in both parts, so the test set is not, for example, missing one species by bad luck.

Now train on the training set and score on the test set:

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier

X, y = load_iris(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=42, stratify=y
)

model = KNeighborsClassifier(n_neighbors=5)
model.fit(X_train, y_train)

print("train accuracy:", round(model.score(X_train, y_train), 3))
print("test accuracy: ", round(model.score(X_test, y_test), 3))
```

```text
train accuracy: 0.973
test accuracy:  0.974
```

For a classifier, `score` returns **accuracy**: the share of predictions that are correct. Here the test accuracy is even a little higher than the training accuracy. With only 38 test flowers, one flower more or less right moves the score by almost 3 percentage points, so small differences like this are just luck. The test accuracy is the number to report, because it tells you how the model is likely to do on flowers it has never seen.

## Looking at individual predictions

A single accuracy number hides the details. Compare the predictions with the true answers for the first ten test flowers:

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier

X, y = load_iris(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=42, stratify=y
)
model = KNeighborsClassifier(n_neighbors=5).fit(X_train, y_train)

predicted = model.predict(X_test)
print("predicted:", predicted[:10])
print("actual:   ", y_test[:10])
print("correct:  ", (predicted == y_test).sum(), "of", len(y_test))
```

```text
predicted: [0 1 1 1 0 1 2 2 2 2]
actual:    [0 1 1 1 0 1 2 2 2 2]
correct:   37 of 38
```

The species are stored as numbers: 0 is setosa, 1 is versicolor and 2 is virginica (the order of `iris.target_names`). Only one of the 38 test flowers was misclassified.

Notice that `fit` returns the model itself, so `KNeighborsClassifier(...).fit(...)` creates and trains it in one line.

## The machine-learning workflow

Real projects repeat this loop:

1. **Define the question** and the target. What exactly do you want to predict, and how will the prediction be used?
2. **Collect and clean the data** (the pandas course).
3. **Explore** it with statistics and charts.
4. **Split** into training and test sets.
5. **Train** one or more models on the training set.
6. **Evaluate** on the test set with a suitable metric.
7. **Improve**: better features, other models, tuned settings. Then evaluate again.

The rest of this course works through steps 4 to 7 in detail.

## Common mistakes

- **Scoring on the training data.** It always looks better than reality. Report the test score.
- **Forgetting `random_state`.** Your results change on every run and nobody can reproduce them.
- **Mixing up `X` and `y` order.** It is always `fit(X, y)`: features first, target second.
- **Leaving the target inside `X`.** If the answer is one of the features, the model "cheats" and the score is meaningless.

## Summary

- Supervised learning learns from features `X` and a target `y`; classification predicts labels and regression predicts numbers.
- Unsupervised learning, such as clustering, has no target.
- Every scikit-learn model uses `fit`, `predict` and `score`.
- Split data with `train_test_split` and judge models on the test set they never saw.
- k-nearest neighbours classifies a point by a vote of its closest training examples.
