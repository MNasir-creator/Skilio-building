---
title: Linear regression
summary: Predict numbers with LinearRegression, read its coefficients, and measure errors with MAE, RMSE and R², compared against a simple baseline.
chapter: Supervised learning
minutes: 14
quiz:
  - q: "A house-price model has a coefficient of 1,500 for size_m2. What does it mean?"
    kind: single
    options: ["Each extra square metre adds about 1,500 to the predicted price, other features unchanged", "Houses cost 1,500 per house", "Size explains 1,500% of the price"]
    correct: [0]
    explain: "A coefficient is the change in the prediction for one extra unit of that feature, while the other features stay the same."
  - q: "MAE is 12,000 and RMSE is 30,000. What does the big difference suggest?"
    kind: single
    options: ["A few predictions have very large errors", "The model is perfect", "The data has no outliers"]
    correct: [0]
    explain: "RMSE squares errors, so a few big misses raise it much more than MAE. A large gap points to some large errors."
  - q: "What does R² = 0 on the test set mean?"
    kind: single
    options: ["The model is no better than always predicting the average", "The model is perfect", "The model has no errors"]
    correct: [0]
    explain: "R² compares the model with a baseline that always predicts the mean. 1 is perfect, 0 is no better than the mean, and below 0 is worse."
  - q: "Why compare a model with a DummyRegressor baseline?"
    kind: single
    options: ["To check the model actually learned something useful", "To make the model train faster", "Because the baseline is always better"]
    correct: [0]
    explain: "A score only means something compared with the simplest possible guess. If a model barely beats the baseline, it is not useful."
---
Classification predicts a label. **Regression** predicts a number: a price, a temperature, the number of minutes a delivery will take. The simplest and most widely used regression model is **linear regression**. In the statistics course you fitted a straight line with one input. Here you fit with many inputs at once and learn how to judge the predictions.

## The data

We build a **Sample** dataset of 300 house sales. Prices depend on size, number of rooms and age, plus random noise, just like real prices depend on things we do not measure:

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(7)
n = 300
houses = pd.DataFrame({
    "size_m2": rng.integers(40, 220, n),
    "rooms": rng.integers(1, 6, n),
    "age_years": rng.integers(0, 60, n),
})
noise = rng.normal(0, 25_000, n)
houses["price"] = (
    40_000 + 1_500 * houses["size_m2"] + 8_000 * houses["rooms"]
    - 700 * houses["age_years"] + noise
).round(-3).astype(int)
print(houses.head())
print(houses["price"].describe().round(0))
```

```text
   size_m2  rooms  age_years   price
0      210      4         18  361000
1      152      2         38  295000
2      163      4         11  289000
3      201      5         11  383000
4      144      4         52  246000
count       300.0
mean     241150.0
std       82956.0
min       44000.0
25%      177750.0
50%      244500.0
75%      309250.0
max      425000.0
Name: price, dtype: float64
```

Because we made the data ourselves, we know the true rule: each square metre adds 1,500, each room 8,000, and each year of age takes away 700. Let us see whether the model can find it.

## Training a LinearRegression

`LinearRegression` finds one number (a **coefficient**) per feature plus an **intercept**, so that

`price ≈ intercept + c1 × size_m2 + c2 × rooms + c3 × age_years`

makes the squared errors on the training data as small as possible (least squares).

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(7)
n = 300
houses = pd.DataFrame({
    "size_m2": rng.integers(40, 220, n),
    "rooms": rng.integers(1, 6, n),
    "age_years": rng.integers(0, 60, n),
})
houses["price"] = (
    40_000 + 1_500 * houses["size_m2"] + 8_000 * houses["rooms"]
    - 700 * houses["age_years"] + rng.normal(0, 25_000, n)
).round(-3).astype(int)

X = houses[["size_m2", "rooms", "age_years"]]
y = houses["price"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=0)

model = LinearRegression().fit(X_train, y_train)
print("intercept:", round(model.intercept_))
for name, coef in zip(X.columns, model.coef_):
    print(f"{name:>10}: {coef:,.0f}")
```

```text
intercept: 38685
   size_m2: 1,503
     rooms: 6,542
 age_years: -648
```

The coefficients are close to the true values, but not exact, because of the noise and because the model only saw 225 houses. Each coefficient reads as: **"one more unit of this feature changes the predicted price by this much, if the other features stay the same."** So a house one year older is predicted to be roughly 700 cheaper.

## Making predictions

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression

rng = np.random.default_rng(7)
n = 300
houses = pd.DataFrame({
    "size_m2": rng.integers(40, 220, n),
    "rooms": rng.integers(1, 6, n),
    "age_years": rng.integers(0, 60, n),
})
houses["price"] = (
    40_000 + 1_500 * houses["size_m2"] + 8_000 * houses["rooms"]
    - 700 * houses["age_years"] + rng.normal(0, 25_000, n)
).round(-3).astype(int)
X = houses[["size_m2", "rooms", "age_years"]]
model = LinearRegression().fit(X, houses["price"])

new = pd.DataFrame({"size_m2": [80, 150], "rooms": [2, 4], "age_years": [30, 5]})
new["predicted"] = model.predict(new).round(-2)
print(new)
```

```text
   size_m2  rooms  age_years  predicted
0       80      2         30   154900.0
1      150      4          5   286100.0
```

## Measuring errors

For regression, "accuracy" does not make sense: a prediction is never exactly right. Instead we measure how far off the predictions are. The three most common metrics:

| Metric | Formula in words | Read it as |
|---|---|---|
| **MAE** (mean absolute error) | average of the absolute errors | "on average we are off by this much" |
| **RMSE** (root mean squared error) | square root of the average squared error | like MAE, but big misses count extra |
| **R²** | 1 − (model's squared errors ÷ squared errors of always predicting the mean) | share of the variation explained; 1 is perfect |

MAE and RMSE are in the same units as the target (here, money). R² has no units.

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(7)
n = 300
houses = pd.DataFrame({
    "size_m2": rng.integers(40, 220, n),
    "rooms": rng.integers(1, 6, n),
    "age_years": rng.integers(0, 60, n),
})
houses["price"] = (
    40_000 + 1_500 * houses["size_m2"] + 8_000 * houses["rooms"]
    - 700 * houses["age_years"] + rng.normal(0, 25_000, n)
).round(-3).astype(int)
X = houses[["size_m2", "rooms", "age_years"]]
y = houses["price"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=0)

model = LinearRegression().fit(X_train, y_train)
pred = model.predict(X_test)
print(f"MAE:  {mean_absolute_error(y_test, pred):,.0f}")
print(f"RMSE: {root_mean_squared_error(y_test, pred):,.0f}")
print(f"R²:   {r2_score(y_test, pred):.3f}")
```

```text
MAE:  20,550
RMSE: 26,565
R²:   0.886
```

On average the model is off by about 20,000, and it explains about 89% of the variation in prices. The noise we added has a standard deviation of 25,000, so an RMSE close to that is about as good as any model can do: the rest is genuinely unpredictable from these features.

`model.score(X_test, y_test)` for a regressor returns R², the same as `r2_score`.

## Always compare with a baseline

Is an MAE of 20,000 good? It depends on the alternative. The simplest possible "model" ignores the features and always predicts the average price from the training set. scikit-learn calls this a `DummyRegressor`:

```python
import numpy as np
import pandas as pd
from sklearn.dummy import DummyRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(7)
n = 300
houses = pd.DataFrame({
    "size_m2": rng.integers(40, 220, n),
    "rooms": rng.integers(1, 6, n),
    "age_years": rng.integers(0, 60, n),
})
houses["price"] = (
    40_000 + 1_500 * houses["size_m2"] + 8_000 * houses["rooms"]
    - 700 * houses["age_years"] + rng.normal(0, 25_000, n)
).round(-3).astype(int)
X = houses[["size_m2", "rooms", "age_years"]]
y = houses["price"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=0)

for model in [DummyRegressor(strategy="mean"), LinearRegression()]:
    model.fit(X_train, y_train)
    mae = mean_absolute_error(y_test, model.predict(X_test))
    r2 = model.score(X_test, y_test)
    print(f"{type(model).__name__:<16} MAE={mae:>8,.0f}  R²={r2:6.3f}")
```

```text
DummyRegressor   MAE=  66,825  R²=-0.035
LinearRegression MAE=  20,550  R²= 0.886
```

The linear model cuts the average error to less than a third of the baseline's. The baseline's R² is close to 0 (slightly below, because the test set's mean differs a little from the training mean). Always report a baseline: it turns "MAE 20,000" into "MAE 20,000, compared with about 67,000 for guessing the average".

## Looking at the residuals

A **residual** is `actual − predicted`. If the model is suitable, residuals look like random noise around 0. If they show a pattern, for example all positive for big houses, a straight-line model is missing something (perhaps a curve), and you need better features or a different model.

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(7)
n = 300
houses = pd.DataFrame({
    "size_m2": rng.integers(40, 220, n),
    "rooms": rng.integers(1, 6, n),
    "age_years": rng.integers(0, 60, n),
})
houses["price"] = (
    40_000 + 1_500 * houses["size_m2"] + 8_000 * houses["rooms"]
    - 700 * houses["age_years"] + rng.normal(0, 25_000, n)
).round(-3).astype(int)
X = houses[["size_m2", "rooms", "age_years"]]
y = houses["price"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=0)
model = LinearRegression().fit(X_train, y_train)

residuals = y_test - model.predict(X_test)
small = X_test["size_m2"] < 130
print("mean residual, smaller houses:", round(residuals[small].mean()))
print("mean residual, larger houses: ", round(residuals[~small].mean()))
```

```text
mean residual, smaller houses: 7781
mean residual, larger houses:  -570
```

Smaller houses are under-predicted by about 7,800 on average and larger houses by almost nothing. The two groups have only 33 and 42 test houses, and the typical error is about 20,000, so a difference of this size can easily come from chance: there is no clear pattern, which is what we hope to see. A scatter plot of residuals against each feature is the usual check in practice.

## Common mistakes

- **Reporting only R².** Also give MAE or RMSE in real units, which people can understand ("off by about 20,000").
- **No baseline.** Without one, nobody can tell whether a score is good.
- **Reading coefficients as causes.** They describe associations in this data. A coefficient can even change sign when you add another, correlated feature.
- **Comparing coefficients of features in different units.** A coefficient per square metre and one per year are not comparable. Scale the features first (a later page) if you need to compare them.
- **Extrapolating.** The model saw houses of 40 to 220 m². Its prediction for 1,000 m² is a guess.

## Summary

- Linear regression predicts a number as an intercept plus one coefficient times each feature.
- Each coefficient is the change in prediction for one more unit of that feature, other features unchanged.
- MAE is the typical error, RMSE punishes big errors more, and R² is the share of variation explained.
- Always compare with a `DummyRegressor` baseline and look at the residuals.
