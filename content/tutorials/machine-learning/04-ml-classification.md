---
title: Classification and its metrics
summary: Predict yes/no outcomes with logistic regression, use predicted probabilities and thresholds, and judge models with the confusion matrix, precision, recall and F1 instead of accuracy alone.
chapter: Supervised learning
minutes: 15
quiz:
  - q: "Only 2% of payments are fraud. A model that always predicts 'not fraud' has an accuracy of..."
    kind: single
    options: ["98%, while catching no fraud at all", "2%", "50%"]
    correct: [0]
    explain: "It is right on every normal payment, so accuracy is 98%, yet it is useless. On imbalanced data, accuracy alone is misleading."
  - q: "Recall for the 'fraud' class answers which question?"
    kind: single
    options: ["Of all real fraud, how much did we catch?", "Of everything we flagged, how much was really fraud?", "How many predictions were correct overall?"]
    correct: [0]
    explain: "Recall = true positives ÷ all actual positives. Precision is the other question: true positives ÷ all predicted positives."
  - q: "You lower the decision threshold from 0.5 to 0.2. What usually happens?"
    kind: single
    options: ["Recall goes up and precision goes down", "Precision goes up and recall goes down", "Both go up"]
    correct: [0]
    explain: "More cases are predicted positive, so you catch more real positives (recall up) but also flag more false alarms (precision down)."
  - q: "What does predict_proba return for a binary classifier?"
    kind: single
    options: ["The probability of each class for each row", "Only the predicted labels", "The accuracy"]
    correct: [0]
    explain: "It returns one column per class; each row's probabilities add up to 1. Column 1 is usually the probability of the positive class."
  - q: "For a cancer screening test, which mistake is usually worse?"
    kind: single
    options: ["A false negative (missing a real case)", "A false positive (a false alarm)", "They are always equally bad"]
    correct: [0]
    explain: "Missing a real case can be very costly, so screening tests aim for high recall, and false alarms are checked by further tests."
---
Many real questions have a yes/no answer. Will this customer cancel their subscription? Is this payment fraud? Will this student pass? These are **binary classification** problems. This page introduces **logistic regression**, the standard first model for them, and, more importantly, how to judge a classifier properly. Accuracy alone can be very misleading.

## The data

We create a **Sample** dataset of 1,000 customers of a subscription service. The target `cancelled` is 1 if the customer left. About one in six customers cancel (16.4%), which is typical: the interesting class is usually the smaller one.

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(3)
n = 1000
customers = pd.DataFrame({
    "months": rng.integers(1, 60, n),
    "logins_per_week": rng.poisson(4, n),
    "support_tickets": rng.poisson(1, n),
})
score = (-0.05 * customers["months"] - 0.45 * customers["logins_per_week"]
         + 0.8 * customers["support_tickets"] + 0.3)
probability = 1 / (1 + np.exp(-score))
customers["cancelled"] = (rng.random(n) < probability).astype(int)
print(customers.head())
print(customers["cancelled"].value_counts(normalize=True).round(3))
```

```text
   months  logins_per_week  support_tickets  cancelled
0      48                6                2          0
1       6                1                0          0
2      11                4                1          0
3      14                6                0          0
4      11                2                0          0
cancelled
0    0.836
1    0.164
Name: proportion, dtype: float64
```

## Logistic regression

Despite its name, logistic regression is a **classification** model. It calculates a weighted sum of the features, like linear regression, and then squeezes that sum through the **sigmoid** function, `1 / (1 + e^(−z))`, which turns any number into a probability between 0 and 1. If the probability is at least 0.5, it predicts class 1.

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(3)
n = 1000
customers = pd.DataFrame({
    "months": rng.integers(1, 60, n),
    "logins_per_week": rng.poisson(4, n),
    "support_tickets": rng.poisson(1, n),
})
score = (-0.05 * customers["months"] - 0.45 * customers["logins_per_week"]
         + 0.8 * customers["support_tickets"] + 0.3)
customers["cancelled"] = (rng.random(n) < 1 / (1 + np.exp(-score))).astype(int)

X = customers[["months", "logins_per_week", "support_tickets"]]
y = customers["cancelled"]
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=0, stratify=y
)

model = LogisticRegression().fit(X_train, y_train)
print("accuracy:", round(model.score(X_test, y_test), 3))
for name, coef in zip(X.columns, model.coef_[0]):
    print(f"{name:>16}: {coef:+.2f}")
```

```text
accuracy: 0.853
          months: -0.04
 logins_per_week: -0.49
 support_tickets: +0.71
```

The signs of the coefficients tell the story: longer membership and more logins make cancelling **less** likely (negative), and more support tickets make it **more** likely (positive).

## Why accuracy is not enough

The accuracy looks good. But compare it with a model that ignores the customer and always answers "will not cancel":

```python
import numpy as np
import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(3)
n = 1000
customers = pd.DataFrame({
    "months": rng.integers(1, 60, n),
    "logins_per_week": rng.poisson(4, n),
    "support_tickets": rng.poisson(1, n),
})
score = (-0.05 * customers["months"] - 0.45 * customers["logins_per_week"]
         + 0.8 * customers["support_tickets"] + 0.3)
customers["cancelled"] = (rng.random(n) < 1 / (1 + np.exp(-score))).astype(int)
X = customers[["months", "logins_per_week", "support_tickets"]]
y = customers["cancelled"]
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=0, stratify=y
)

lazy = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)
print("always 'stays' accuracy:", round(lazy.score(X_test, y_test), 3))
```

```text
always 'stays' accuracy: 0.837
```

A model that has learned nothing scores 0.837, only 1.6 percentage points below our logistic regression (0.853), because most customers stay. When one class is much more common (the data is **imbalanced**), accuracy mostly measures how common that class is. We need metrics that look at each kind of mistake.

## The confusion matrix

A **confusion matrix** counts the four possible outcomes. Call "cancelled" the **positive** class:

| | Predicted: stays (0) | Predicted: cancels (1) |
|---|---|---|
| **Actually stays (0)** | True negative (TN) | False positive (FP): false alarm |
| **Actually cancels (1)** | False negative (FN): missed | True positive (TP): caught |

From these counts come the key metrics:

- **Precision** = TP ÷ (TP + FP): of the customers we flagged, how many really cancelled?
- **Recall** = TP ÷ (TP + FN): of the customers who really cancelled, how many did we catch?
- **F1** = the harmonic mean of precision and recall, one number that is only high when both are.

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(3)
n = 1000
customers = pd.DataFrame({
    "months": rng.integers(1, 60, n),
    "logins_per_week": rng.poisson(4, n),
    "support_tickets": rng.poisson(1, n),
})
score = (-0.05 * customers["months"] - 0.45 * customers["logins_per_week"]
         + 0.8 * customers["support_tickets"] + 0.3)
customers["cancelled"] = (rng.random(n) < 1 / (1 + np.exp(-score))).astype(int)
X = customers[["months", "logins_per_week", "support_tickets"]]
y = customers["cancelled"]
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=0, stratify=y
)
model = LogisticRegression().fit(X_train, y_train)
pred = model.predict(X_test)

print(confusion_matrix(y_test, pred))
print("precision:", round(precision_score(y_test, pred), 3))
print("recall:   ", round(recall_score(y_test, pred), 3))
print("F1:       ", round(f1_score(y_test, pred), 3))
```

```text
[[244   7]
 [ 37  12]]
precision: 0.632
recall:    0.245
F1:        0.353
```

The matrix has the true classes as rows and the predicted classes as columns, in the order 0, 1. The bottom row shows the 49 customers who really cancelled. The model catches only 12 of them (recall 12 ÷ 49 = 0.245) and misses 37. Its precision is better: it flags 7 + 12 = 19 customers, and 12 of them really cancelled (precision 12 ÷ 19 = 0.632). Whether that balance is acceptable depends on what you will do with the predictions.

`classification_report` prints all of these per class in one go:

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(3)
n = 1000
customers = pd.DataFrame({
    "months": rng.integers(1, 60, n),
    "logins_per_week": rng.poisson(4, n),
    "support_tickets": rng.poisson(1, n),
})
score = (-0.05 * customers["months"] - 0.45 * customers["logins_per_week"]
         + 0.8 * customers["support_tickets"] + 0.3)
customers["cancelled"] = (rng.random(n) < 1 / (1 + np.exp(-score))).astype(int)
X = customers[["months", "logins_per_week", "support_tickets"]]
y = customers["cancelled"]
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=0, stratify=y
)
model = LogisticRegression().fit(X_train, y_train)
print(classification_report(y_test, model.predict(X_test), target_names=["stays", "cancels"]))
```

```text
              precision    recall  f1-score   support

       stays       0.87      0.97      0.92       251
     cancels       0.63      0.24      0.35        49

    accuracy                           0.85       300
   macro avg       0.75      0.61      0.64       300
weighted avg       0.83      0.85      0.83       300
```

`support` is the number of real cases of each class in the test set.

## Probabilities and the threshold

`predict` uses a threshold of 0.5. `predict_proba` gives you the probabilities themselves, so you can choose your own threshold. Suppose the company calls every flagged customer with a special offer. Calls are cheap and losing a customer is expensive, so it wants high **recall**, even if that means more false alarms:

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import precision_score, recall_score
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(3)
n = 1000
customers = pd.DataFrame({
    "months": rng.integers(1, 60, n),
    "logins_per_week": rng.poisson(4, n),
    "support_tickets": rng.poisson(1, n),
})
score = (-0.05 * customers["months"] - 0.45 * customers["logins_per_week"]
         + 0.8 * customers["support_tickets"] + 0.3)
customers["cancelled"] = (rng.random(n) < 1 / (1 + np.exp(-score))).astype(int)
X = customers[["months", "logins_per_week", "support_tickets"]]
y = customers["cancelled"]
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=0, stratify=y
)
model = LogisticRegression().fit(X_train, y_train)

proba = model.predict_proba(X_test)[:, 1]   # probability of class 1
print("first five:", proba[:5].round(2))
for threshold in [0.5, 0.35, 0.2]:
    pred = (proba >= threshold).astype(int)
    print(f"threshold {threshold}: flagged={pred.sum():>3}  "
          f"precision={precision_score(y_test, pred):.2f}  recall={recall_score(y_test, pred):.2f}")
```

```text
first five: [0.   0.2  0.42 0.11 0.65]
threshold 0.5: flagged= 19  precision=0.63  recall=0.24
threshold 0.35: flagged= 49  precision=0.47  recall=0.47
threshold 0.2: flagged=108  precision=0.30  recall=0.65
```

Lowering the threshold from 0.5 to 0.2 flags 108 customers instead of 19. Recall rises from 0.24 to 0.65 (we catch more of the real leavers) and precision falls from 0.63 to 0.30 (more of the flagged customers would have stayed anyway). There is no "correct" threshold: choose it from the cost of each mistake.

## Which metric should you use?

| Situation | Costly mistake | Focus on |
|---|---|---|
| Disease screening | Missing a sick patient (FN) | Recall |
| Spam filter | Hiding a real email (FP) | Precision |
| Balanced classes, equal costs | Both similar | Accuracy or F1 |
| Imbalanced classes, both matter | Both | F1, and look at the confusion matrix |

## Common mistakes

- **Reporting only accuracy on imbalanced data.** Always compare with a `DummyClassifier` and show the confusion matrix.
- **Mixing up precision and recall.** Precision starts from the predictions; recall starts from the real positives.
- **Treating 0.5 as a law.** The threshold is a business decision.
- **Forgetting `stratify=y`.** With a rare class, an unlucky split can leave very few positives in the test set.

## Summary

- Logistic regression turns a weighted sum into a probability with the sigmoid function.
- On imbalanced data, high accuracy can mean nothing; compare with a baseline.
- The confusion matrix counts TN, FP, FN and TP; precision, recall and F1 are built from it.
- `predict_proba` plus your own threshold lets you trade precision against recall.
