---
title: Preprocessing and pipelines
summary: Prepare real data for models by scaling numbers, one-hot encoding categories and filling missing values, and combine every step into a Pipeline with ColumnTransformer so nothing leaks from the test set.
chapter: Building better models
minutes: 15
quiz:
  - q: "Why does k-nearest neighbours need scaled features?"
    kind: single
    options: ["It uses distances, so a feature with large numbers would dominate", "Scaling makes it run faster", "k-NN only accepts values between 0 and 1"]
    correct: [0]
    explain: "If one feature is in thousands and another in single digits, distances are almost entirely decided by the first one."
  - q: "How should a column 'city' with values Lahore, Karachi and Islamabad be given to a linear model?"
    kind: single
    options: ["One-hot encoded into three 0/1 columns", "Replaced by 1, 2 and 3", "Dropped, because models cannot use text"]
    correct: [0]
    explain: "Numbers 1, 2, 3 would suggest an order and distances that do not exist. One-hot encoding gives each city its own column."
  - q: "Why must the scaler be fitted on the training set only?"
    kind: single
    options: ["Fitting it on all data leaks information from the test set", "The scaler cannot handle test data", "It is faster"]
    correct: [0]
    explain: "The test set must play the role of unseen data. Learning means or standard deviations from it is a form of data leakage."
  - q: "What is the main benefit of a Pipeline?"
    kind: single
    options: ["All preprocessing is fitted on training data only and applied the same way everywhere", "It makes the model more complex", "It removes the need for a test set"]
    correct: [0]
    explain: "The pipeline's fit learns every step from the training data, and predict applies the same steps to new data. That prevents leakage and copy-paste mistakes."
  - q: "What does handle_unknown='ignore' do in OneHotEncoder?"
    kind: single
    options: ["A category not seen in training becomes all zeros instead of an error", "It deletes rows with unknown categories", "It ignores the whole column"]
    correct: [0]
    explain: "New categories appear in real data. With 'ignore' the encoder outputs zeros for them instead of raising an error."
---
Real data is messy. Columns are measured in very different units, some are text categories instead of numbers, and some values are missing. Most models cannot use such data directly. This page shows the standard preparation steps and, just as important, how to apply them **correctly** with scikit-learn pipelines.

## Scaling numeric features

Some models are sensitive to the scale of the features: k-nearest neighbours (distances), logistic and linear regression with regularisation, support vector machines and neural networks. Imagine salary in rupees (tens of thousands) next to age in years (tens). In a distance calculation, a salary difference of 1,000 would outweigh an age difference of 40 years.

`StandardScaler` rescales each column to mean 0 and standard deviation 1. These are the z-scores from the statistics course:

```python
import numpy as np
from sklearn.preprocessing import StandardScaler

X = np.array([[25, 40_000], [32, 65_000], [47, 120_000], [51, 90_000]])
scaler = StandardScaler().fit(X)
print("means:", scaler.mean_.tolist())
print(scaler.transform(X).round(2))
```

```text
means: [38.75, 78750.0]
[[-1.29 -1.31]
 [-0.63 -0.46]
 [ 0.78  1.39]
 [ 1.15  0.38]]
```

After scaling, both columns are on the same footing. The effect on a distance-based model can be large. The wine dataset that comes with scikit-learn has 13 chemical measurements on very different scales:

```python
from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler

X, y = load_wine(return_X_y=True)
print("smallest and largest column means:", X.mean(axis=0).min().round(2), X.mean(axis=0).max().round(2))
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)

raw = KNeighborsClassifier().fit(X_train, y_train)
print("k-NN without scaling:", round(raw.score(X_test, y_test), 3))

scaler = StandardScaler().fit(X_train)          # learn means from TRAINING data only
scaled = KNeighborsClassifier().fit(scaler.transform(X_train), y_train)
print("k-NN with scaling:   ", round(scaled.score(scaler.transform(X_test), y_test), 3))
```

```text
smallest and largest column means: 0.36 746.89
k-NN without scaling: 0.722
k-NN with scaling:    0.963
```

Without scaling, the column with values in the hundreds (proline, mean about 747) decides almost every distance, and accuracy is only 0.722. After scaling it jumps to 0.963. Tree models, by contrast, do not need scaling at all.

Notice the comment: the scaler is fitted on the **training** data, and the same fitted scaler then transforms the test data. Fitting on all the data first would let information about the test set (its mean and spread) leak into training. This is called **data leakage**, and it makes scores look better than they will be in real use.

## Encoding categories

Models need numbers. A column like `city` holds text. The tempting shortcut, replacing Lahore with 1, Karachi with 2 and Islamabad with 3, tells a linear model that Islamabad is "three times" Lahore and that Karachi lies between them. That is nonsense.

**One-hot encoding** gives each category its own 0/1 column instead:

```python
import pandas as pd
from sklearn.preprocessing import OneHotEncoder

df = pd.DataFrame({"city": ["Lahore", "Karachi", "Islamabad", "Lahore"]})
encoder = OneHotEncoder(handle_unknown="ignore", sparse_output=False).fit(df)
print(encoder.get_feature_names_out())
print(encoder.transform(df))
print(encoder.transform(pd.DataFrame({"city": ["Quetta"]})))
```

```text
['city_Islamabad' 'city_Karachi' 'city_Lahore']
[[0. 0. 1.]
 [0. 1. 0.]
 [1. 0. 0.]
 [0. 0. 1.]]
[[0. 0. 0.]]
```

Quetta never appeared in training. With `handle_unknown="ignore"` it becomes all zeros instead of crashing your app when a new city shows up. Categories that **do** have a natural order, such as small/medium/large, can use `OrdinalEncoder` with the order given explicitly.

## Filling missing values

Most scikit-learn models refuse `NaN`. `SimpleImputer` fills gaps with a value learned from the training data, such as the median of the column (robust to outliers) or the most frequent category:

```python
import numpy as np
from sklearn.impute import SimpleImputer

ages = np.array([[23.0], [np.nan], [31.0], [45.0], [np.nan], [29.0]])
imputer = SimpleImputer(strategy="median").fit(ages)
print("median learned:", imputer.statistics_)
print(imputer.transform(ages).ravel())
```

```text
median learned: [30.]
[23. 30. 31. 45. 30. 29.]
```

Filling values hides the fact that they were missing, and sometimes "missing" carries information (a customer who did not give a phone number may behave differently). `SimpleImputer(add_indicator=True)` also adds a 0/1 column marking which values were filled.

## Putting it all together: ColumnTransformer and Pipeline

A real table needs different steps for different columns. `ColumnTransformer` applies one set of steps to the numeric columns and another to the categorical columns. A `Pipeline` then chains the preprocessing and the model into **one object** with the usual `fit` and `predict`.

Here is a **Sample** dataset of loan applications with numbers, categories and missing values:

```python
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

rng = np.random.default_rng(1)
n = 600
loans = pd.DataFrame({
    "income": rng.normal(80_000, 25_000, n).round(-2),
    "debt": rng.normal(20_000, 10_000, n).clip(0).round(-2),
    "years_employed": rng.integers(0, 30, n).astype(float),
    "city": rng.choice(["Lahore", "Karachi", "Islamabad"], n),
    "home": rng.choice(["rent", "own", "family"], n, p=[0.5, 0.3, 0.2]),
})
risk = (loans["debt"] / loans["income"] * 6 - loans["years_employed"] * 0.08
        + (loans["home"] == "rent") * 0.7 - 1.2)
loans["defaulted"] = (rng.random(n) < 1 / (1 + np.exp(-risk))).astype(int)
loans.loc[rng.choice(n, 40, replace=False), "years_employed"] = np.nan
loans.loc[rng.choice(n, 25, replace=False), "home"] = np.nan

numeric = ["income", "debt", "years_employed"]
categorical = ["city", "home"]
preprocess = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), numeric),
    ("cat", make_pipeline(SimpleImputer(strategy="most_frequent"),
                          OneHotEncoder(handle_unknown="ignore")), categorical),
])
model = Pipeline([("prep", preprocess), ("clf", LogisticRegression())])

X = loans[numeric + categorical]
y = loans["defaulted"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)

model.fit(X_train, y_train)
print("missing values in X_train:", int(X_train.isna().sum().sum()))
print("test accuracy:", round(model.score(X_test, y_test), 3))
print("columns after preprocessing:", list(model.named_steps["prep"].get_feature_names_out()))
```

```text
missing values in X_train: 45
test accuracy: 0.72
columns after preprocessing: ['num__income', 'num__debt', 'num__years_employed', 'cat__city_Islamabad', 'cat__city_Karachi', 'cat__city_Lahore', 'cat__home_family', 'cat__home_own', 'cat__home_rent']
```

One call, `model.fit(X_train, y_train)`, did everything in the right order: it learned the medians, scaling and categories from the training rows only, transformed them, and trained the logistic regression. `model.score(X_test, ...)` applied exactly the same learned steps to the test rows. The raw DataFrame, with text and missing values, goes in; predictions come out. An accuracy of 0.72 may not sound high, but 44% of the test applicants defaulted, so always guessing "no default" would score only 0.56. Defaults also depend partly on chance in this data, so no model can be close to perfect.

## Why pipelines matter

- **No leakage.** Every step is fitted only on the data passed to `fit`. This also holds inside cross-validation (next page), where doing it by hand is very easy to get wrong.
- **No copy-paste mistakes.** You cannot forget to scale the test data or apply a different encoder to it.
- **One object to save and deploy.** New data in production goes through exactly the same steps.
- **Easy to swap parts.** Replace `LogisticRegression()` with `RandomForestClassifier()` and everything else stays the same.

Using the trained pipeline on a brand-new application is one line, even with a missing value and a city the model has never seen:

```python
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

rng = np.random.default_rng(1)
n = 600
loans = pd.DataFrame({
    "income": rng.normal(80_000, 25_000, n).round(-2),
    "debt": rng.normal(20_000, 10_000, n).clip(0).round(-2),
    "years_employed": rng.integers(0, 30, n).astype(float),
    "city": rng.choice(["Lahore", "Karachi", "Islamabad"], n),
    "home": rng.choice(["rent", "own", "family"], n, p=[0.5, 0.3, 0.2]),
})
risk = (loans["debt"] / loans["income"] * 6 - loans["years_employed"] * 0.08
        + (loans["home"] == "rent") * 0.7 - 1.2)
loans["defaulted"] = (rng.random(n) < 1 / (1 + np.exp(-risk))).astype(int)

numeric = ["income", "debt", "years_employed"]
categorical = ["city", "home"]
preprocess = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), numeric),
    ("cat", make_pipeline(SimpleImputer(strategy="most_frequent"),
                          OneHotEncoder(handle_unknown="ignore")), categorical),
])
model = Pipeline([("prep", preprocess), ("clf", LogisticRegression())])
model.fit(loans[numeric + categorical], loans["defaulted"])

new = pd.DataFrame({
    "income": [95_000, 40_000], "debt": [5_000, 30_000],
    "years_employed": [12.0, np.nan], "city": ["Lahore", "Multan"], "home": ["own", "rent"],
})
print(model.predict_proba(new)[:, 1].round(2))
```

```text
[0.13 0.8 ]
```

The first applicant (high income, low debt, owns a home) gets a low default probability; the second (low income, high debt, renting) a much higher one.

## Common mistakes

- **Fitting the scaler or imputer on all the data before splitting.** That is leakage. Put the steps in a pipeline instead.
- **Encoding categories as 1, 2, 3** for models that treat numbers as amounts.
- **Calling `fit_transform` on the test set.** The test set is only ever transformed with steps fitted on training data.
- **Dropping every row with a missing value** without checking how many rows, and which kind, you lose.

## Summary

- Scale numeric features for distance-based and regularised models; trees do not need it.
- One-hot encode categories, with `handle_unknown="ignore"` for categories that appear later.
- Fill missing values with `SimpleImputer`, optionally marking which ones were filled.
- `ColumnTransformer` sends each column to the right steps, and `Pipeline` chains them with the model, so everything is learned from training data only.
