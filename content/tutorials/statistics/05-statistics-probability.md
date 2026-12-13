---
title: Probability basics
summary: Probability as a share of outcomes, the AND and OR rules, conditional probability, expected value, and checking answers with simulations.
chapter: Probability
minutes: 12
quiz:
  - q: "A fair die is rolled. What is the probability of rolling a number greater than 4?"
    kind: single
    options: ["1/6", "1/3", "1/2"]
    correct: [1]
    explain: "Two outcomes (5 and 6) out of six equally likely ones: 2/6 = 1/3."
  - q: "Two independent events have probabilities 0.5 and 0.2. What is the probability that both happen?"
    kind: single
    options: ["0.7", "0.1", "0.3"]
    correct: [1]
    explain: "For independent events, multiply: 0.5 × 0.2 = 0.1."
  - q: "What does P(A | B) mean?"
    kind: single
    options: ["The probability of A and B", "The probability of A, given that B happened", "The probability of B, given A"]
    correct: [1]
    explain: "The bar means 'given'. It is the probability of A among only the cases where B is true."
  - q: "A game pays 10 dollars with probability 0.1 and nothing otherwise. A ticket costs 2 dollars. What is the expected profit per game?"
    kind: single
    options: ["+1 dollar", "-1 dollar", "0 dollars"]
    correct: [1]
    explain: "Expected winnings are 0.1 × 10 = 1 dollar, minus the 2 dollar ticket = -1 dollar per game on average."
---
**Probability** measures how likely something is, on a scale from 0 (impossible) to 1 (certain). Data scientists use it constantly: the chance that a customer cancels, that a transaction is fraud, that an A/B test result is just luck. Machine-learning classifiers even output probabilities directly. This page covers the core rules, conditional probability (the idea behind many surprising results) and expected value, and shows how to check every answer with a quick simulation.

## Probability as a share of outcomes

When all outcomes are equally likely, the probability of an event is:

`P(event) = number of outcomes in the event / total number of outcomes`

For a fair die, the chance of an even number is 3 / 6 = 0.5. We can also estimate probabilities from data: if 120 of 1,000 visitors bought something, the estimated probability that a visitor buys is 120 / 1,000 = 0.12.

```python
from fractions import Fraction

die = [1, 2, 3, 4, 5, 6]
even = [x for x in die if x % 2 == 0]
print(Fraction(len(even), len(die)))

visitors, buyers = 1000, 120
print(buyers / visitors)
```

```text
1/2
0.12
```

## Simulation: let the computer roll the dice

A powerful habit is to check probability answers by **simulation**: repeat a random experiment many times and count how often the event happens. NumPy makes this fast:

```python
import numpy as np

rng = np.random.default_rng(1)
rolls = rng.integers(1, 7, size=100_000)
print("P(even) ≈", np.mean(rolls % 2 == 0))
print("P(6)    ≈", round(np.mean(rolls == 6), 4), "exact", round(1 / 6, 4))
```

```text
P(even) ≈ 0.49907
P(6)    ≈ 0.1664 exact 0.1667
```

`np.mean` of a True/False array is the share of True values, which is exactly an estimated probability. With 100,000 repeats the estimate is usually correct to two or three decimal places.

## The complement rule

The probability that something does **not** happen is `1 - P(it happens)`. This is often the easiest way to solve "at least one" questions. What is the chance of at least one six in four rolls?

```python
import numpy as np

exact = 1 - (5 / 6) ** 4
rng = np.random.default_rng(2)
rolls = rng.integers(1, 7, size=(100_000, 4))
simulated = np.mean((rolls == 6).any(axis=1))
print(round(exact, 4), round(simulated, 4))
```

```text
0.5177 0.5194
```

"No six in one roll" has probability 5/6, so "no six in four rolls" is (5/6)⁴, and "at least one six" is 1 minus that.

## AND and OR

For two events A and B:

- **AND, independent events.** If one does not affect the other, multiply: `P(A and B) = P(A) × P(B)`. Two coin flips both landing heads: 0.5 × 0.5 = 0.25.
- **OR.** Add, then subtract the overlap that was counted twice: `P(A or B) = P(A) + P(B) - P(A and B)`.

```python
cards = [(rank, suit) for rank in range(1, 14) for suit in "SHDC"]
hearts = {c for c in cards if c[1] == "H"}
picture = {c for c in cards if c[0] >= 11}

p = lambda event: len(event) / len(cards)
print("P(heart)            ", round(p(hearts), 3))
print("P(picture card)     ", round(p(picture), 3))
print("P(heart or picture) ", round(p(hearts | picture), 3))
print("by the formula      ", round(p(hearts) + p(picture) - p(hearts & picture), 3))
```

```text
P(heart)             0.25
P(picture card)      0.231
P(heart or picture)  0.423
by the formula       0.423
```

The three picture hearts would be counted twice if we just added, which is why the overlap is subtracted.

## Conditional probability

**Conditional probability** is the probability of A **given** that B is known to be true, written `P(A | B)`. You restrict attention to the cases where B happened:

`P(A | B) = P(A and B) / P(B)`

Tables of data make this concrete. Here are 1,000 website visits:

```python
import pandas as pd

visits = pd.DataFrame({
    "device": ["phone"] * 600 + ["laptop"] * 400,
    "bought": [True] * 30 + [False] * 570 + [True] * 40 + [False] * 360,
})
print(pd.crosstab(visits["device"], visits["bought"], margins=True))
print("P(bought)          ", visits["bought"].mean())
print("P(bought | phone)  ", visits.loc[visits["device"] == "phone", "bought"].mean())
print("P(bought | laptop) ", visits.loc[visits["device"] == "laptop", "bought"].mean())
```

```text
bought  False  True   All
device                   
laptop    360    40   400
phone     570    30   600
All       930    70  1000
P(bought)           0.07
P(bought | phone)   0.05
P(bought | laptop)  0.1
```

Overall 7% of visits buy, but laptop visits buy twice as often as phone visits. Conditional probabilities like these drive real decisions, such as improving the phone checkout.

Be careful not to swap the condition: `P(bought | laptop)` (10%) is a different question from `P(laptop | bought)`, the share of buyers who used a laptop, which is 40 / 70 ≈ 57%.

## A famous surprise: rare conditions and good tests

Suppose 1% of transactions are fraud. A fraud detector catches 95% of fraud, and wrongly flags 5% of honest transactions. If a transaction is flagged, what is the chance it is really fraud? Most people guess about 95%. Let us count with 100,000 transactions:

```python
total = 100_000
fraud = total * 0.01
honest = total - fraud
flagged_fraud = fraud * 0.95
flagged_honest = honest * 0.05
print("flagged:", flagged_fraud + flagged_honest)
print("P(fraud | flagged) =", round(flagged_fraud / (flagged_fraud + flagged_honest), 3))
```

```text
flagged: 5900.0
P(fraud | flagged) = 0.161
```

Only about 16% of flagged transactions are fraud, because honest transactions are so much more common that their 5% of false alarms outnumber the real fraud. This reasoning is called **Bayes' rule**, and it is why "accuracy" alone can mislead when one class is rare (you will meet this again in machine learning).

## Expected value

The **expected value** is the long-run average result of a random process: multiply each outcome by its probability and add them up. Should a shop offer a 5-dollar coupon if it makes 30% of customers buy a 40-dollar item instead of 20%?

```python
import numpy as np

without = 0.20 * 40
with_coupon = 0.30 * (40 - 5)
print("expected revenue per customer:", without, "vs", with_coupon)

rng = np.random.default_rng(3)
buys = rng.random(100_000) < 0.30
print("simulated:", round(np.mean(np.where(buys, 35, 0)), 2))
```

```text
expected revenue per customer: 8.0 vs 10.5
simulated: 10.54
```

The coupon raises the expected revenue from 8 to 10.5 dollars per customer, even though each sale earns less.

## Common mistakes

- **Adding probabilities of overlapping events** without subtracting the overlap.
- **Multiplying probabilities of events that are not independent.** Rain today and rain tomorrow are related.
- **Swapping the condition:** `P(A | B)` is not `P(B | A)`.
- **Ignoring how rare something is** (the base rate), as in the fraud example.
- **Trusting a simulation with too few repeats.** Use tens of thousands, and set a seed.

## Summary

- Probability is a number from 0 to 1; with equally likely outcomes it is favourable outcomes divided by all outcomes.
- `1 - P(A)` gives the chance that A does not happen, handy for "at least one" questions.
- Multiply for independent AND; add and subtract the overlap for OR.
- `P(A | B)` restricts attention to the cases where B is true; base rates matter.
- Expected value is the probability-weighted average outcome; simulations check every answer.
